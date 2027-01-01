import { useCallback, useRef, useState } from 'react';
import {
  createStateFromTemplate,
  findTemplateByRecipientAndMood,
  type LetterState,
  type LetterTemplate,
  type MoodId,
  type PaperStyle,
  type RecipientId,
  type StampInstance,
} from '../../core/letter';
import { loadDraftStorage, useDraftSync } from './useDraftSync';

const loadTemplates = () =>
  import('../../generated/templates.baked.json').then((m) => m.default as LetterTemplate[]);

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

const clearLocationHash = () => {
  if (window.location.hash) window.history.replaceState(null, '', window.location.pathname);
};

export function useLetterStudio(initialTemplate: LetterTemplate) {
  const [state, setState] = useState<LetterState>(() => createStateFromTemplate(initialTemplate));
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [viewMode, setViewMode] = useState<ViewMode>('write');
  const [corruptedReason, setCorruptedReason] = useState<string | undefined>(undefined);
  const selfPreviewRef = useRef(false);
  const [selectedStampId, setSelectedStampId] = useState<string | null>(null);

  useDraftSync(initialTemplate, state, viewMode, setState, setSettings);

  const resetToMode = useCallback((mode: ViewMode, reason?: string) => {
    setCorruptedReason(reason);
    setSelectedStampId(null);
    selfPreviewRef.current = false;
    setViewMode(mode);
  }, []);

  const handleHydrateShared = useCallback((shared: LetterState) => {
    setState(shared);
    resetToMode('envelope');
  }, [resetToMode]);

  const handleCorruptedUrl = useCallback(
    (reason?: string) => resetToMode('corrupted', reason),
    [resetToMode]
  );

  function pickAndApply(pick: (list: readonly LetterTemplate[]) => LetterTemplate | undefined): void {
    void loadTemplates().then((list) => {
      const tpl = pick(list);
      if (!tpl) return;
      setState((prev) => ({
        ...createStateFromTemplate(tpl),
        stamps: prev.stamps,
        initialHash: prev.stamps.length === 0 ? tpl.initialHash : undefined,
      }));
      setViewMode('write');
    });
  }

  const selectRecipient = (recipient: RecipientId) =>
    pickAndApply((list) => findTemplateByRecipientAndMood(list, recipient, state.mood));
  const selectMood = (mood: MoodId) =>
    pickAndApply((list) => findTemplateByRecipientAndMood(list, state.recipient, mood));
  const pickRandomTemplate = () =>
    pickAndApply((list) => {
      const pool = list.filter((t) => t.id !== state.templateId);
      return pool[Math.floor(Math.random() * pool.length)] ?? list[0];
    });

  function patchState(patch: Partial<LetterState>): void {
    setState((prev) => ({ ...prev, ...patch, initialHash: undefined }));
  }

  function updateStyle(patch: Partial<PaperStyle>): void {
    setState((prev) => ({ ...prev, initialHash: undefined, style: { ...prev.style, ...patch } }));
  }

  function updateStamps(updater: (prev: readonly StampInstance[]) => StampInstance[]): void {
    setState((prev) => ({ ...prev, initialHash: undefined, stamps: updater(prev.stamps) }));
  }

  function previewEnvelope(): void {
    selfPreviewRef.current = true;
    setViewMode('envelope');
  }

  function finishEnvelopeOpen(): void {
    setViewMode(selfPreviewRef.current ? 'write' : 'received');
    selfPreviewRef.current = false;
    if (typeof document !== 'undefined') {
      requestAnimationFrame(() => document.getElementById('main-content')?.focus({ preventScroll: true }));
    }
  }

  function startQuickReply(): void {
    clearLocationHash();
    void import('../../core/letterGuards').then(({ buildQuickReplyState }) => {
      setState((prev) => buildQuickReplyState(prev));
      resetToMode('write');
    });
  }

  function resetToWrite(): void {
    clearLocationHash();
    setState(createStateFromTemplate(initialTemplate));
    resetToMode('write');
    void loadDraftStorage().then(({ clearDraftFromIdb }) => clearDraftFromIdb());
  }

  function updateSettings(patch: Partial<AppSettings>): void {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      void loadDraftStorage().then(({ saveSettingsToIdb }) => saveSettingsToIdb(next));
      return next;
    });
  }

  function importDraft(draft: LetterState): void {
    setState(draft);
    resetToMode('write');
  }

  return {
    state, settings, viewMode, corruptedReason, selectedStampId, setSelectedStampId,
    handleHydrateShared, handleCorruptedUrl, selectRecipient, selectMood, pickRandomTemplate,
    patchState, updateStyle, updateStamps, previewEnvelope, finishEnvelopeOpen,
    startQuickReply, resetToWrite, updateSettings, importDraft,
  };
}
