import { lazy, Suspense, useEffect, useState } from 'react';
import { getContrastRatio, isContrastReadable, suggestReadableTextColor } from '../../core/contrast';
import { withBase } from '../../core/basePath';
import { countBodyGraphemes } from '../../core/textMetrics';
import type { EnvelopeRitual, LetterState, PaperStyle } from '../../core/letter';
import type { CuratedSample } from '../../core/seoRoutes';
import { applyProofreadFix, type ProofreadIssue } from '../../core/proofreadTypes';
import { pinFavorite, type PinnedFavoriteEntry } from '../settings/draftVault';
import { EditorChipsBar, EditorHeaderBar, EditorOverlays } from './EditorChipsBar';
import { ProofreadBar } from './ProofreadBar';
import {
  deriveOccasionMode,
  EditorAssistContext,
  isOmimaiContext,
  toEditorSnapshot,
  useEditorHistory,
  type EditorSnapshot,
} from './useEditorHistory';
import { useProofreader } from './useProofreader';
import { useVisualViewportOffset } from './useVisualViewport';

const PhraseBox = lazy(() => import('./PhraseBox'));

export interface LetterPresetPatch {
  title?: string;
  body?: string;
  psText?: string;
  stamp?: string;
  envelopeRitual?: EnvelopeRitual;
}

export interface EditorPanelProps {
  state: LetterState;
  proofreadEnabled: boolean;
  checkToneConsistency: boolean;
  onPatch: (patch: Partial<LetterState>) => void;
  onUpdateStyle: (patch: Partial<PaperStyle>) => void;
  onInsertPhrase: (phrase: string, position: 'start' | 'end') => void;
  onResetDraft: () => void;
}

export function EditorPanel({
  state, proofreadEnabled, checkToneConsistency,
  onPatch, onUpdateStyle, onInsertPhrase, onResetDraft,
}: EditorPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [isFocused, setIsFocused] = useState(false);
  const [isComposing, setIsComposing] = useState(false);
  const [proofreadActivated, setProofreadActivated] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [pinNotice, setPinNotice] = useState(false);
  const [quietMode, setQuietMode] = useState(() => isOmimaiContext(state.mood));
  const [lowPressure, setLowPressure] = useState(false);

  const history = useEditorHistory<EditorSnapshot>(15);
  const occasionMode = deriveOccasionMode(state.mood);

  useEffect(() => {
    setMounted(true);
    void import('../seo/hydrateSeoActions').then(({ hydrateSeoActions }) =>
      hydrateSeoActions(withBase('/sw.js'))
    );
  }, []);
  useEffect(() => {
    const onApplySample = (e: Event) => {
      const sample = (e as CustomEvent<CuratedSample>).detail;
      if (!sample) return;
      onPatch({
        toName: sample.toName,
        title: sample.title,
        body: sample.body,
        psText: sample.psText ?? '',
      });
    };
    window.addEventListener('kokoro:apply-sample', onApplySample);
    return () => window.removeEventListener('kokoro:apply-sample', onApplySample);
  }, [onPatch]);
  useEffect(() => {
    history.reset();
    if (isOmimaiContext(state.mood)) setQuietMode(true);
  }, [state.templateId, state.recipient, state.mood, history.reset]);

  const keyboardOffset = useVisualViewportOffset();
  const charCount = countBodyGraphemes(state.body);
  const readingSeconds = charCount === 0 ? 0 : Math.max(5, Math.ceil(charCount / 7));

  const { issues, analyzerReady } = useProofreader({
    text: state.body, enabled: proofreadEnabled, activated: proofreadActivated,
    checkToneConsistency, occasionMode, quietMode, isComposing,
  });

  const contrastRatio = getContrastRatio(state.style.bgColor, state.style.textColor);
  const readable = isContrastReadable(state.style.bgColor, state.style.textColor);

  const proofStatusText = !proofreadEnabled
    ? '校正OFF'
    : !proofreadActivated
      ? '入力時に校正開始'
      : analyzerReady
        ? 'ローカル校正OK'
        : '校正準備中';

  function applySnapshot(snap: EditorSnapshot): void {
    onPatch({ title: snap.title, body: snap.body, psText: snap.psText, stamp: snap.stamp });
    onUpdateStyle({ envelopeRitual: snap.envelopeRitual });
  }

  function handleApplyIssue(issue: ProofreadIssue): void {
    history.push(toEditorSnapshot(state));
    onPatch({ body: applyProofreadFix(state.body, issue) });
  }

  function handleApplyPreset(patch: LetterPresetPatch): void {
    setProofreadActivated(true);
    history.push(toEditorSnapshot(state));
    const nextPatch: Partial<LetterState> = {};
    if (patch.title !== undefined) nextPatch.title = patch.title;
    if (patch.body !== undefined) nextPatch.body = patch.body;
    if (patch.psText !== undefined) nextPatch.psText = patch.psText;
    if (patch.stamp !== undefined) nextPatch.stamp = patch.stamp;
    if (Object.keys(nextPatch).length > 0) onPatch(nextPatch);
    if (patch.envelopeRitual) onUpdateStyle({ envelopeRitual: patch.envelopeRitual });
  }

  function handleUndo(): void {
    const prev = history.undo(toEditorSnapshot(state));
    if (prev) applySnapshot(prev);
  }

  function handleRedo(): void {
    const next = history.redo(toEditorSnapshot(state));
    if (next) applySnapshot(next);
  }

  function handleInsertPhrase(phrase: string, position: 'start' | 'end'): void {
    setProofreadActivated(true);
    history.push(toEditorSnapshot(state));
    onInsertPhrase(phrase, position);
  }

  function handleQuickPin(): void {
    void pinFavorite(state).then(() => {
      setPinNotice(true);
      setTimeout(() => setPinNotice(false), 1800);
    });
  }

  function handleApplyFavorite(fav: PinnedFavoriteEntry): void {
    history.push(toEditorSnapshot(state));
    onPatch({ title: fav.title, psText: fav.psText, stamp: fav.stamp });
    onUpdateStyle(fav.style);
  }

  function handleRestoreDraft(draft: LetterState): void {
    history.push(toEditorSnapshot(state));
    onPatch({
      toName: draft.toName, title: draft.title, body: draft.body,
      fromName: draft.fromName, psText: draft.psText, stamp: draft.stamp,
    });
    onUpdateStyle(draft.style);
  }

  return (
    <section className="editor-panel" aria-label="手紙の文章編集と校正">
      <EditorHeaderBar
        charCount={charCount}
        readingSeconds={readingSeconds}
        proofStatusText={proofStatusText}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        pinNotice={pinNotice}
        isOpen={isOpen}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onOpenVault={() => setVaultOpen(true)}
        onQuickPin={handleQuickPin}
        onToggleOpen={() => setIsOpen((p) => !p)}
      />

      <ProofreadBar
        readable={readable}
        contrastRatio={contrastRatio}
        issues={issues}
        onFixContrast={() => onUpdateStyle({ textColor: suggestReadableTextColor(state.style.bgColor) })}
        onApplyIssue={handleApplyIssue}
      />

      {isOpen && (
        <div className="editor-fields">
          <EditorChipsBar
            state={state}
            quietMode={quietMode}
            lowPressure={lowPressure}
            onToggleQuietMode={(next) => { setQuietMode(next); setProofreadActivated(true); }}
            onToggleLowPressure={setLowPressure}
            onApplyBody={(body) => handleApplyPreset({ body })}
            onUpdateStyle={onUpdateStyle}
          />

          <div className="field-row">
            <label className="field">
              <span className="field__label">宛名</span>
              <input type="text" maxLength={60} value={state.toName} onChange={(e) => onPatch({ toName: e.target.value })} />
            </label>
            <label className="field">
              <span className="field__label">印鑑</span>
              <input type="text" maxLength={4} value={state.stamp} onChange={(e) => onPatch({ stamp: e.target.value })} />
            </label>
          </div>

          <label className="field">
            <span className="field__label">タイトル</span>
            <input type="text" maxLength={80} value={state.title} onChange={(e) => onPatch({ title: e.target.value })} />
          </label>

          <label className="field">
            <span className="field__label">本文</span>
            <textarea
              rows={5} maxLength={1200} data-testid="body-textarea" value={state.body}
              onFocus={() => { setIsFocused(true); setProofreadActivated(true); }}
              onBlur={() => setIsFocused(false)}
              onCompositionStart={() => setIsComposing(true)}
              onCompositionEnd={(e) => { setIsComposing(false); setProofreadActivated(true); onPatch({ body: e.currentTarget.value }); }}
              onChange={(e) => { setProofreadActivated(true); history.push(toEditorSnapshot(state)); onPatch({ body: e.target.value }); }}
              placeholder="伝えたい想いを入力..."
            />
          </label>

          <div className="phrase-box-slot">
            {mounted ? (
              <EditorAssistContext.Provider value={{ body: state.body, lowPressure, onReplaceBody: (body) => handleApplyPreset({ body }) }}>
                <Suspense fallback={<div className="phrase-box phrase-box--placeholder" />}>
                  <PhraseBox
                    state={state}
                    canUndo={history.canUndo}
                    onInsertPhrase={handleInsertPhrase}
                    onApplyPreset={handleApplyPreset}
                    onUndo={handleUndo}
                    onActivateAssist={() => setProofreadActivated(true)}
                  />
                </Suspense>
              </EditorAssistContext.Provider>
            ) : (
              <div className="phrase-box phrase-box--placeholder" />
            )}
          </div>

          <div className="field-row--split">
            <label className="field">
              <span className="field__label">差出人</span>
              <input type="text" maxLength={60} value={state.fromName} onChange={(e) => onPatch({ fromName: e.target.value })} />
            </label>
            <label className="field">
              <span className="field__label">追伸 (P.S. / 任意)</span>
              <input
                type="text" maxLength={140} data-testid="ps-input" value={state.psText}
                onChange={(e) => onPatch({ psText: e.target.value })}
                placeholder={state.recipient === 'colleague' ? '※目上の方宛ては空欄が丁寧です' : '追伸：返信は気にしないでね'}
              />
            </label>
          </div>

          <div className="draft-footer">
            <p className="itp-note">
              下書きは端末内(IndexedDB)に自動保存されます。Safari(ITP)環境では7日間未訪問で自動削除される場合があります。
            </p>
            <button type="button" className="btn-reset-draft" onClick={onResetDraft}>下書きリセット</button>
          </div>
        </div>
      )}

      <EditorOverlays
        mounted={mounted}
        vaultOpen={vaultOpen}
        state={state}
        imeVisible={isFocused && (keyboardOffset > 0 || issues.length > 0)}
        keyboardOffset={keyboardOffset}
        charCount={charCount}
        firstIssue={issues[0]}
        onCloseVault={() => setVaultOpen(false)}
        onApplyBody={(body) => handleApplyPreset({ body })}
        onRestoreDraft={handleRestoreDraft}
        onApplyFavorite={handleApplyFavorite}
        onApplyIssue={handleApplyIssue}
        onQuickClosing={() => handleInsertPhrase('改めて、いつも本当にありがとう。', 'end')}
      />
    </section>
  );
}

export default EditorPanel;
