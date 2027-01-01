import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildQuickReplyState,
  clampLetterState,
  createStateFromTemplate,
  findTemplateByRecipientAndMood,
  type EnvelopeRitual,
  type LetterState,
  type LetterTemplate,
  type MoodId,
  type PaperStyle,
  type RecipientId,
} from '../../core/letter';
import { extractHashState } from '../../core/shareUrl';
import type { StampId } from '../../core/stamps';

export interface LetterPresetPatch {
  title?: string;
  body?: string;
  psText?: string;
  stamp?: string;
  envelopeRitual?: EnvelopeRitual;
}

interface TextSnapshot {
  title: string;
  body: string;
  psText: string;
  stamp: string;
  envelopeRitual: EnvelopeRitual;
}

export type ViewMode = 'write' | 'envelope' | 'received' | 'corrupted';

export interface AppSettings {
  soundEnabled: boolean;
  proofreadEnabled: boolean;
  checkToneConsistency: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  proofreadEnabled: true,
  checkToneConsistency: false,
};

export function useLetterStudio(initialTemplate: LetterTemplate) {
  const [catalog, setCatalog] = useState<readonly LetterTemplate[]>([initialTemplate]);
  const [state, setState] = useState<LetterState>(() => createStateFromTemplate(initialTemplate));
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [viewMode, setViewMode] = useState<ViewMode>('write');
  const [isSelfPreviewEnvelope, setIsSelfPreviewEnvelope] = useState(false);
  const [selectedStampId, setSelectedStampId] = useState<string | null>(null);
  const [previousSnapshot, setPreviousSnapshot] = useState<TextSnapshot | null>(null);
  const hydratedIdbRef = useRef(false);

  const loadFullCatalog = useCallback(async (): Promise<readonly LetterTemplate[]> => {
    if (catalog.length >= 40) return catalog;
    const mod = await import('../../generated/templates.baked.json');
    const loaded = mod.default as LetterTemplate[];
    setCatalog(loaded);
    return loaded;
  }, [catalog]);

  const handleHydrateShared = useCallback((shared: LetterState) => {
    setState(shared);
    setPreviousSnapshot(null);
    setSelectedStampId(null);
    setIsSelfPreviewEnvelope(false);
    setViewMode('envelope');
  }, []);

  const handleCorruptedUrl = useCallback(() => {
    setViewMode('corrupted');
  }, []);

  useEffect(() => {
    void loadFullCatalog();
    void import('../settings/draftStorage').then(({ loadSettingsFromIdb, loadDraftFromIdb }) => {
      void loadSettingsFromIdb().then(setSettings);
      if (extractHashState(window.location.hash).mode !== 'none') {
        hydratedIdbRef.current = true;
        return;
      }
      void loadDraftFromIdb().then((saved) => {
        hydratedIdbRef.current = true;
        if (
          saved &&
          saved.recipient === initialTemplate.recipient &&
          saved.mood === initialTemplate.mood
        ) {
          setState(clampLetterState(saved));
        }
      });
    });
  }, [initialTemplate.recipient, initialTemplate.mood, loadFullCatalog]);

  useEffect(() => {
    if (!hydratedIdbRef.current || viewMode !== 'write') return;
    const timer = setTimeout(() => {
      void import('../settings/draftStorage').then(({ saveDraftToIdb }) => saveDraftToIdb(state));
    }, 400);
    return () => clearTimeout(timer);
  }, [state, viewMode]);

  function selectRecipient(recipient: RecipientId): void {
    void loadFullCatalog().then((list) => {
      const tpl = findTemplateByRecipientAndMood(list, recipient, state.mood);
      setPreviousSnapshot(null);
      setState((prev) => ({
        ...createStateFromTemplate(tpl),
        stamps: prev.stamps,
        initialHash: prev.stamps.length === 0 ? tpl.initialHash : undefined,
      }));
      setViewMode('write');
    });
  }

  function selectMood(mood: MoodId): void {
    void loadFullCatalog().then((list) => {
      const tpl = findTemplateByRecipientAndMood(list, state.recipient, mood);
      setPreviousSnapshot(null);
      setState((prev) => ({
        ...createStateFromTemplate(tpl),
        stamps: prev.stamps,
        initialHash: prev.stamps.length === 0 ? tpl.initialHash : undefined,
      }));
      setViewMode('write');
    });
  }

  function pickRandomTemplate(): void {
    void loadFullCatalog().then((list) => {
      const pool = list.filter((t) => t.id !== state.templateId);
      const picked = pool[Math.floor(Math.random() * pool.length)] ?? list[0];
      if (picked) {
        setPreviousSnapshot(null);
        setState((prev) => ({
          ...createStateFromTemplate(picked),
          stamps: prev.stamps,
          initialHash: prev.stamps.length === 0 ? picked.initialHash : undefined,
        }));
        setViewMode('write');
      }
    });
  }

  function patchState(patch: Partial<LetterState>): void {
    setState((prev) => ({ ...prev, ...patch, initialHash: undefined }));
  }

  function applyLetterPreset(patch: LetterPresetPatch): void {
    setState((prev) => {
      setPreviousSnapshot({
        title: prev.title,
        body: prev.body,
        psText: prev.psText,
        stamp: prev.stamp,
        envelopeRitual: prev.style.envelopeRitual,
      });
      return {
        ...prev,
        initialHash: undefined,
        title: patch.title ?? prev.title,
        body: patch.body ?? prev.body,
        psText: patch.psText ?? prev.psText,
        stamp: patch.stamp ?? prev.stamp,
        style: patch.envelopeRitual
          ? { ...prev.style, envelopeRitual: patch.envelopeRitual }
          : prev.style,
      };
    });
  }

  function undoLetterEdit(): void {
    if (!previousSnapshot) return;
    const snap = previousSnapshot;
    setPreviousSnapshot(null);
    setState((prev) => ({
      ...prev,
      initialHash: undefined,
      title: snap.title,
      body: snap.body,
      psText: snap.psText,
      stamp: snap.stamp,
      style: { ...prev.style, envelopeRitual: snap.envelopeRitual },
    }));
  }

  function updateStyle(patch: Partial<PaperStyle>): void {
    setState((prev) => ({ ...prev, initialHash: undefined, style: { ...prev.style, ...patch } }));
  }

  function addStamp(stampId: StampId): void {
    const count = state.stamps.length;
    const id = `s-${Date.now()}-${count}`;
    const offset = (count % 4) * 0.08;
    const nextStamp = {
      id,
      stampId,
      x: Math.min(0.86, 0.72 - offset),
      y: Math.min(0.82, 0.24 + offset),
      scale: 1,
      rotate: 0,
    };
    setState((prev) => ({ ...prev, initialHash: undefined, stamps: [...prev.stamps.slice(0, 11), nextStamp] }));
    setSelectedStampId(id);
  }

  function moveStamp(id: string, x: number, y: number): void {
    setState((prev) => ({
      ...prev,
      initialHash: undefined,
      stamps: prev.stamps.map((s) => (s.id === id ? { ...s, x, y } : s)),
    }));
  }

  function scaleStamp(id: string, delta: number): void {
    setState((prev) => ({
      ...prev,
      initialHash: undefined,
      stamps: prev.stamps.map((s) =>
        s.id === id ? { ...s, scale: Math.min(2, Math.max(0.5, Number((s.scale + delta).toFixed(2)))) } : s
      ),
    }));
  }

  function rotateStamp(id: string, delta: number): void {
    setState((prev) => ({
      ...prev,
      initialHash: undefined,
      stamps: prev.stamps.map((s) =>
        s.id === id ? { ...s, rotate: Math.min(45, Math.max(-45, (s.rotate ?? 0) + delta)) } : s
      ),
    }));
  }

  function removeStamp(id: string): void {
    setState((prev) => ({ ...prev, initialHash: undefined, stamps: prev.stamps.filter((s) => s.id !== id) }));
  }

  function previewEnvelope(): void {
    setIsSelfPreviewEnvelope(true);
    setViewMode('envelope');
  }

  function finishEnvelopeOpen(): void {
    setViewMode(isSelfPreviewEnvelope ? 'write' : 'received');
    setIsSelfPreviewEnvelope(false);
  }

  function startQuickReply(): void {
    if (typeof window !== 'undefined' && window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    setState((prev) => buildQuickReplyState(prev));
    setPreviousSnapshot(null);
    setSelectedStampId(null);
    setIsSelfPreviewEnvelope(false);
    setViewMode('write');
  }

  function resetToWrite(): void {
    if (typeof window !== 'undefined' && window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    setState(createStateFromTemplate(initialTemplate));
    setPreviousSnapshot(null);
    setSelectedStampId(null);
    setIsSelfPreviewEnvelope(false);
    setViewMode('write');
    void import('../settings/draftStorage').then(({ clearDraftFromIdb }) => clearDraftFromIdb());
  }

  function updateSettings(patch: Partial<AppSettings>): void {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      void import('../settings/draftStorage').then(({ saveSettingsToIdb }) => saveSettingsToIdb(next));
      return next;
    });
  }

  return {
    state, settings, viewMode, canUndo: previousSnapshot !== null, selectedStampId, setSelectedStampId,
    handleHydrateShared, handleCorruptedUrl, selectRecipient, selectMood, pickRandomTemplate,
    patchState, applyLetterPreset, undoLetterEdit, updateStyle, addStamp, moveStamp, scaleStamp,
    rotateStamp, removeStamp, previewEnvelope, finishEnvelopeOpen, startQuickReply, resetToWrite, updateSettings,
  };
}
