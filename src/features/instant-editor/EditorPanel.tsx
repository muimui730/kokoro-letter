import { lazy, Suspense, useEffect, useState } from 'react';
import { getContrastRatio, isContrastReadable, suggestReadableTextColor } from '../../core/contrast';
import type { LetterState } from '../../core/letter';
import { applyProofreadFix, type ProofreadIssue } from '../../core/proofreadTypes';
import type { LetterPresetPatch } from './useLetterStudio';
import { useProofreader } from './useProofreader';
import { useVisualViewportOffset } from './useVisualViewport';

const PhraseBox = lazy(() => import('./PhraseBox'));

interface EditorPanelProps {
  state: LetterState;
  proofreadEnabled: boolean;
  checkToneConsistency: boolean;
  canUndo: boolean;
  onPatch: (patch: Partial<LetterState>) => void;
  onFixContrast: (textColor: string) => void;
  onInsertPhrase: (phrase: string, position: 'start' | 'end') => void;
  onApplyPreset: (patch: LetterPresetPatch) => void;
  onUndo: () => void;
  onResetDraft: () => void;
}

export function EditorPanel({
  state,
  proofreadEnabled,
  checkToneConsistency,
  canUndo,
  onPatch,
  onFixContrast,
  onInsertPhrase,
  onApplyPreset,
  onUndo,
  onResetDraft,
}: EditorPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [isFocused, setIsFocused] = useState(false);
  const [isComposing, setIsComposing] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const keyboardOffset = useVisualViewportOffset();
  const charCount = Array.from(state.body.replace(/\s/g, '')).length;
  const readingSeconds = charCount === 0 ? 0 : Math.max(5, Math.ceil(charCount / 7));

  const { issues, analyzerReady } = useProofreader({
    text: state.body,
    enabled: proofreadEnabled,
    checkToneConsistency,
    isComposing,
  });

  const contrastRatio = getContrastRatio(state.style.bgColor, state.style.textColor);
  const readable = isContrastReadable(state.style.bgColor, state.style.textColor);

  function handleApplyIssue(issue: ProofreadIssue): void {
    onPatch({ body: applyProofreadFix(state.body, issue) });
  }

  return (
    <section className="editor-panel" aria-label="手紙の文章編集と校正">
      <div className="editor-panel__header">
        <div className="metrics-strip">
          <span className="metrics-badge">{charCount}文字</span>
          <span className="metrics-badge">約{readingSeconds}秒</span>
          <span className="metrics-badge metrics-badge--warm">
            {proofreadEnabled ? (analyzerReady ? 'ローカル校正OK' : '校正待機') : '校正OFF'}
          </span>
        </div>
        <button
          type="button"
          className="text-toggle"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          {isOpen ? '入力欄をたたむ' : '文面を編集する'}
        </button>
      </div>

      {!readable && (
        <div className="contrast-alert" role="alert" data-testid="contrast-warning">
          <span>
            文字が読みにくくなっています（コントラスト比 {contrastRatio.toFixed(1)}:1 / 推奨 4.5:1以上）
          </span>
          <button
            type="button"
            className="contrast-alert__btn"
            onClick={() => onFixContrast(suggestReadableTextColor(state.style.bgColor))}
          >
            自動で読みやすく補正
          </button>
        </div>
      )}

      {issues.length > 0 && (
        <div className="proofread-bar" role="status" aria-live="polite" data-testid="proofread-bar">
          <span className="proofread-bar__title">校正サジェスト:</span>
          <div className="proofread-bar__list">
            {issues.map((issue) =>
              issue.original ? (
                <button
                  key={issue.id}
                  type="button"
                  className="proofread-fix"
                  data-testid="proofread-fix"
                  onClick={() => handleApplyIssue(issue)}
                  title={issue.message}
                >
                  「{issue.original}」→「{issue.replacement}」に修正
                </button>
              ) : (
                <span key={issue.id} className="proofread-note">
                  {issue.message}
                </span>
              )
            )}
          </div>
        </div>
      )}

      {isOpen && (
        <div className="editor-fields">
          <div className="field-row">
            <label className="field">
              <span className="field__label">宛名</span>
              <input
                type="text"
                maxLength={60}
                value={state.toName}
                onChange={(e) => onPatch({ toName: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field__label">印鑑</span>
              <input
                type="text"
                maxLength={4}
                value={state.stamp}
                onChange={(e) => onPatch({ stamp: e.target.value })}
              />
            </label>
          </div>

          <label className="field">
            <span className="field__label">タイトル</span>
            <input
              type="text"
              maxLength={80}
              value={state.title}
              onChange={(e) => onPatch({ title: e.target.value })}
            />
          </label>

          <label className="field">
            <span className="field__label">本文</span>
            <textarea
              rows={5}
              maxLength={1200}
              data-testid="body-textarea"
              value={state.body}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onCompositionStart={() => setIsComposing(true)}
              onCompositionEnd={(e) => {
                setIsComposing(false);
                onPatch({ body: e.currentTarget.value });
              }}
              onChange={(e) => onPatch({ body: e.target.value })}
              placeholder="伝えたい想いを入力..."
            />
          </label>

          <div className="phrase-box-slot">
            {mounted ? (
              <Suspense fallback={<div className="phrase-box phrase-box--placeholder" />}>
                <PhraseBox
                  state={state}
                  canUndo={canUndo}
                  onInsertPhrase={onInsertPhrase}
                  onApplyPreset={onApplyPreset}
                  onUndo={onUndo}
                />
              </Suspense>
            ) : (
              <div className="phrase-box phrase-box--placeholder" />
            )}
          </div>

          <div className="field-row--split">
            <label className="field">
              <span className="field__label">差出人</span>
              <input
                type="text"
                maxLength={60}
                value={state.fromName}
                onChange={(e) => onPatch({ fromName: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field__label">追伸 (P.S. / 任意)</span>
              <input
                type="text"
                maxLength={140}
                data-testid="ps-input"
                value={state.psText}
                onChange={(e) => onPatch({ psText: e.target.value })}
                placeholder={
                  state.recipient === 'colleague'
                    ? '※目上の方宛ては空欄が丁寧です'
                    : '追伸：返信は気にしないでね'
                }
              />
            </label>
          </div>

          <div className="draft-footer">
            <p className="itp-note">
              下書きは端末内(IndexedDB)に自動保存されます。Safari(ITP)環境では7日間未訪問で自動削除される場合があります。
            </p>
            <button type="button" className="btn-reset-draft" onClick={onResetDraft}>
              下書きリセット
            </button>
          </div>
        </div>
      )}

      {isFocused && (keyboardOffset > 0 || issues.length > 0) && (
        <div
          className="ime-assist-bar"
          style={keyboardOffset > 0 ? { bottom: `${keyboardOffset}px` } : undefined}
        >
          <span>{charCount}文字</span>
          {issues[0]?.original ? (
            <button
              type="button"
              className="ime-assist-bar__fix"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleApplyIssue(issues[0])}
            >
              修正: {issues[0].replacement}
            </button>
          ) : (
            <button
              type="button"
              className="ime-assist-bar__chip"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onInsertPhrase('改めて、いつも本当にありがとう。', 'end')}
            >
              + 結びを追加
            </button>
          )}
        </div>
      )}
    </section>
  );
}
