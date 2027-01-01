import { useCallback, useState } from 'react';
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
import { useDraftSync } from './useDraftSync';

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

  useDraftSync(initialTemplate, state, viewMode, setState, setSettings);

  const loadFullCatalog = useCallback(async (): Promise<readonly LetterTemplate[]> => {
    if (catalog.length >= 40) return catalog;
    const mod = await import('../../generated/templates.baked.json');
    const loaded = mod.default as LetterTemplate[];
    setCatalog(loaded);
    return loaded;
  }, [catalog]);

  const handleHydrateShared = useCallback((shared: LetterState) => {
    setState(shared);
    setSelectedStampId(null);
    setIsSelfPreviewEnvelope(false);
    setViewMode('envelope');
  }, []);

  const handleCorruptedUrl = useCallback(() => setViewMode('corrupted'), []);

  function pickAndApply(pick: (list: readonly LetterTemplate[]) => LetterTemplate | undefined): void {
    void loadFullCatalog().then((list) => {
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
    setIsSelfPreviewEnvelope(true);
    setViewMode('envelope');
  }

  function finishEnvelopeOpen(): void {
    setViewMode(isSelfPreviewEnvelope ? 'write' : 'received');
    setIsSelfPreviewEnvelope(false);
  }

  function startQuickReply(): void {
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname);
    void import('../../core/letterGuards').then(({ buildQuickReplyState }) => {
      setState((prev) => buildQuickReplyState(prev));
      setSelectedStampId(null);
      setIsSelfPreviewEnvelope(false);
      setViewMode('write');
    });
  }

  function resetToWrite(): void {
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname);
    setState(createStateFromTemplate(initialTemplate));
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
    state, settings, viewMode, selectedStampId, setSelectedStampId,
    handleHydrateShared, handleCorruptedUrl, selectRecipient, selectMood, pickRandomTemplate,
    patchState, updateStyle, updateStamps, previewEnvelope, finishEnvelopeOpen,
    startQuickReply, resetToWrite, updateSettings,
  };
}
