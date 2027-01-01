import { lazy, Suspense, useEffect, useState } from 'react';
import { getContrastRatio, isContrastReadable, suggestReadableTextColor } from '../../core/contrast';
import type { EnvelopeRitual, LetterState, PaperStyle } from '../../core/letter';
import { applyProofreadFix, type ProofreadIssue } from '../../core/proofreadTypes';
import { ImeAssistBar } from './ImeAssistBar';
import { ProofreadBar } from './ProofreadBar';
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

interface TextSnapshot {
  title: string;
  body: string;
  psText: string;
  stamp: string;
  envelopeRitual: EnvelopeRitual;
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
  const [prevSnap, setPrevSnap] = useState<TextSnapshot | null>(null);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { setPrevSnap(null); }, [state.templateId, state.recipient, state.mood]);

  const keyboardOffset = useVisualViewportOffset();
  const charCount = Array.from(state.body.replace(/\s/g, '')).length;
  const readingSeconds = charCount === 0 ? 0 : Math.max(5, Math.ceil(charCount / 7));

  const { issues, analyzerReady } = useProofreader({
    text: state.body, enabled: proofreadEnabled, activated: proofreadActivated,
    checkToneConsistency, isComposing,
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

  function handleApplyIssue(issue: ProofreadIssue): void {
    onPatch({ body: applyProofreadFix(state.body, issue) });
  }

  function handleApplyPreset(patch: LetterPresetPatch): void {
    setProofreadActivated(true);
    setPrevSnap({
      title: state.title, body: state.body, psText: state.psText,
      stamp: state.stamp, envelopeRitual: state.style.envelopeRitual,
    });
    const nextPatch: Partial<LetterState> = {};
    if (patch.title !== undefined) nextPatch.title = patch.title;
    if (patch.body !== undefined) nextPatch.body = patch.body;
    if (patch.psText !== undefined) nextPatch.psText = patch.psText;
    if (patch.stamp !== undefined) nextPatch.stamp = patch.stamp;
    if (Object.keys(nextPatch).length > 0) onPatch(nextPatch);
    if (patch.envelopeRitual) onUpdateStyle({ envelopeRitual: patch.envelopeRitual });
  }

  function handleUndo(): void {
    if (!prevSnap) return;
    const snap = prevSnap;
    setPrevSnap(null);
    onPatch({ title: snap.title, body: snap.body, psText: snap.psText, stamp: snap.stamp });
    onUpdateStyle({ envelopeRitual: snap.envelopeRitual });
  }

  function handleInsertPhrase(phrase: string, position: 'start' | 'end'): void {
    setProofreadActivated(true);
    onInsertPhrase(phrase, position);
  }

  return (
    <section className="editor-panel" aria-label="手紙の文章編集と校正">
      <div className="editor-panel__header">
        <div className="metrics-strip">
          <span className="metrics-badge">{charCount}文字</span>
          <span className="metrics-badge">約{readingSeconds}秒</span>
          <span className="metrics-badge metrics-badge--warm">{proofStatusText}</span>
        </div>
        <button type="button" className="text-toggle" aria-expanded={isOpen} onClick={() => setIsOpen((p) => !p)}>
          {isOpen ? '入力欄をたたむ' : '文面を編集する'}
        </button>
      </div>

      <ProofreadBar
        readable={readable}
        contrastRatio={contrastRatio}
        issues={issues}
        onFixContrast={() => onUpdateStyle({ textColor: suggestReadableTextColor(state.style.bgColor) })}
        onApplyIssue={handleApplyIssue}
      />

      {isOpen && (
        <div className="editor-fields">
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
              onChange={(e) => { setProofreadActivated(true); onPatch({ body: e.target.value }); }}
              placeholder="伝えたい想いを入力..."
            />
          </label>

          <div className="phrase-box-slot">
            {mounted ? (
              <Suspense fallback={<div className="phrase-box phrase-box--placeholder" />}>
                <PhraseBox
                  state={state}
                  canUndo={prevSnap !== null}
                  onInsertPhrase={handleInsertPhrase}
                  onApplyPreset={handleApplyPreset}
                  onUndo={handleUndo}
                  onActivateAssist={() => setProofreadActivated(true)}
                />
              </Suspense>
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

      <ImeAssistBar
        visible={isFocused && (keyboardOffset > 0 || issues.length > 0)}
        keyboardOffset={keyboardOffset}
        charCount={charCount}
        firstIssue={issues[0]}
        onApplyIssue={handleApplyIssue}
        onQuickClosing={() => handleInsertPhrase('改めて、いつも本当にありがとう。', 'end')}
      />
    </section>
  );
}

export default EditorPanel;
