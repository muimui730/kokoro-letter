import { lazy, Suspense } from 'react';
import { isThemeSuggestionApplied, suggestThemeFromText } from '../../core/suggestThemeLink';
import { convertDigitsToKanjiVertical } from '../../core/kanjiNumeral';
import { convertBodyToLowPressure } from '../../core/suggestPoliteness';
import { suggestReadableTextColor } from '../../core/contrast';
import type { LetterState, PaperStyle } from '../../core/letter';
import type { ProofreadIssue } from '../../core/proofreadTypes';
import type { PinnedFavoriteEntry } from '../settings/draftVault';
import { ConfirmDialog } from './ConfirmDialog';
import { DraftCompareModal } from './DraftCompareModal';
import { ImeAssistBar } from './ImeAssistBar';

const MobileMiniPreview = lazy(() => import('./MobileMiniPreview'));

interface EditorChipsBarProps {
  state: LetterState;
  quietMode: boolean;
  lowPressure: boolean;
  onToggleQuietMode: (next: boolean) => void;
  onToggleLowPressure: (next: boolean) => void;
  onApplyBody: (body: string, notice?: string) => void;
  onUpdateStyle: (patch: Partial<PaperStyle>) => void;
}

export function EditorChipsBar({
  state,
  quietMode,
  lowPressure,
  onToggleQuietMode,
  onToggleLowPressure,
  onApplyBody,
  onUpdateStyle,
}: EditorChipsBarProps) {
  const themeSuggestion = suggestThemeFromText(state.title, state.body);
  const showThemeChip =
    themeSuggestion !== null && !isThemeSuggestionApplied(state.style, themeSuggestion);
  const showFamilyChip = state.recipient === 'family' && state.style.fontSize < 20;
  const showKanjiChip = state.style.writingMode === 'vertical';

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
      <label className="builder-toggle">
        <input
          type="checkbox"
          data-testid="quiet-mode-toggle"
          checked={quietMode}
          onChange={(e) => onToggleQuietMode(e.target.checked)}
        />
        <span>静音モード（プレッシャー表現を検知）</span>
      </label>
      <label className="builder-toggle">
        <input
          type="checkbox"
          data-testid="low-pressure-toggle"
          checked={lowPressure}
          onChange={(e) => onToggleLowPressure(e.target.checked)}
        />
        <span>控えめ表現</span>
      </label>
      {lowPressure && (
        <button
          type="button"
          className="mini-chip"
          onClick={() => onApplyBody(convertBodyToLowPressure(state.body), '控えめ表現に変換しました')}
        >
          本文を控えめ表現に整える
        </button>
      )}
      {showKanjiChip && (
        <button
          type="button"
          className="mini-chip"
          data-testid="kanji-numeral-btn"
          onClick={() => onApplyBody(convertDigitsToKanjiVertical(state.body), '漢数字へ変換しました')}
        >
          縦書き向けに漢数字へ変換
        </button>
      )}
      {showFamilyChip && (
        <button
          type="button"
          className="mini-chip"
          data-testid="family-optimize-btn"
          onClick={() =>
            onUpdateStyle({
              fontSize: 20,
              textColor: suggestReadableTextColor(state.style.bgColor),
            })
          }
        >
          読みやすい大文字(20px)+高コントラストにする
        </button>
      )}
      {showThemeChip && themeSuggestion && (
        <button
          type="button"
          className="mini-chip"
          data-testid="theme-suggest-chip"
          onClick={() => onUpdateStyle(themeSuggestion.stylePatch)}
        >
          ✨ {themeSuggestion.label}
        </button>
      )}
    </div>
  );
}

interface EditorHeaderBarProps {
  charCount: number;
  readingSeconds: number;
  issueCount: number;
  isAnalyzing: boolean;
  canUndo: boolean;
  canRedo: boolean;
  pinNotice: boolean;
  isOpen: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onOpenVault: () => void;
  onQuickPin: () => void;
  onToggleOpen: () => void;
}

export function EditorHeaderBar({
  charCount,
  readingSeconds,
  issueCount,
  isAnalyzing,
  canUndo,
  canRedo,
  pinNotice,
  isOpen,
  onUndo,
  onRedo,
  onOpenVault,
  onQuickPin,
  onToggleOpen,
}: EditorHeaderBarProps) {
  return (
    <div className="editor-panel__header">
      <div className="metrics-strip">
        <span className="metrics-badge">{charCount}文字</span>
        <span className="metrics-badge">約{readingSeconds}秒</span>
        {isAnalyzing ? (
          <span className="metrics-badge metrics-badge--busy" aria-busy="true" data-testid="proofread-status-badge">
            ローカル辞書で校正中…
          </span>
        ) : issueCount > 0 ? (
          <span className="metrics-badge metrics-badge--warn" data-testid="proofread-status-badge">
            確認ポイント {issueCount}件
          </span>
        ) : (
          <span className="metrics-badge metrics-badge--ok" data-testid="proofread-status-badge">
            ローカル校正OK
          </span>
        )}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 4 }}>
        <button type="button" className="mini-pill" data-testid="undo-btn" disabled={!canUndo} onClick={onUndo}>
          戻す
        </button>
        <button type="button" className="mini-pill" data-testid="redo-btn" disabled={!canRedo} onClick={onRedo}>
          進む
        </button>
        <button type="button" className="mini-pill" data-testid="open-draft-vault" onClick={onOpenVault}>
          比較・下書き
        </button>
        <button type="button" className="mini-pill" data-testid="quick-pin-btn" onClick={onQuickPin}>
          {pinNotice ? '★保存済' : '★ピン留め'}
        </button>
        <button type="button" className="text-toggle" aria-expanded={isOpen} onClick={onToggleOpen}>
          {isOpen ? '入力欄をたたむ' : '文面を編集する'}
        </button>
      </div>
    </div>
  );
}

interface RefineFeedbackBarProps {
  message: string;
  canUndo: boolean;
  onUndo: () => void;
  onDismiss: () => void;
}

export function RefineFeedbackBar({ message, canUndo, onUndo, onDismiss }: RefineFeedbackBarProps) {
  return (
    <div className="refine-feedback-bar" data-testid="refine-feedback-bar" role="status" aria-live="polite">
      <span className="refine-feedback-bar__text">{message}</span>
      <div className="refine-feedback-bar__actions">
        {canUndo && (
          <button type="button" className="mini-pill" data-testid="feedback-undo-btn" onClick={onUndo}>
            元に戻す
          </button>
        )}
        <button type="button" className="mini-pill" onClick={onDismiss}>
          閉じる
        </button>
      </div>
    </div>
  );
}

interface EditorOverlaysProps {
  mounted: boolean;
  vaultOpen: boolean;
  resetConfirmOpen: boolean;
  state: LetterState;
  imeVisible: boolean;
  keyboardOffset: number;
  charCount: number;
  firstIssue: ProofreadIssue | undefined;
  onCloseVault: () => void;
  onConfirmReset: () => void;
  onCancelReset: () => void;
  onApplyBody: (body: string, notice?: string) => void;
  onRestoreDraft: (draft: LetterState) => void;
  onApplyFavorite: (fav: PinnedFavoriteEntry) => void;
  onApplyIssue: (issue: ProofreadIssue) => void;
  onQuickClosing: () => void;
}

export function EditorOverlays({
  mounted,
  vaultOpen,
  resetConfirmOpen,
  state,
  imeVisible,
  keyboardOffset,
  charCount,
  firstIssue,
  onCloseVault,
  onConfirmReset,
  onCancelReset,
  onApplyBody,
  onRestoreDraft,
  onApplyFavorite,
  onApplyIssue,
  onQuickClosing,
}: EditorOverlaysProps) {
  return (
    <>
      <DraftCompareModal
        open={vaultOpen}
        state={state}
        onClose={onCloseVault}
        onApplyBody={(body) => onApplyBody(body, '比較した文面を反映しました')}
        onRestoreDraft={onRestoreDraft}
        onApplyFavorite={onApplyFavorite}
      />
      <ConfirmDialog
        open={resetConfirmOpen}
        title="下書きをリセットしますか？"
        description="いま編集中の本文・デザインは初期状態に戻ります。元に戻せないため、必要なら先に保存してください。"
        confirmLabel="リセットする"
        cancelLabel="編集を続ける"
        onConfirm={onConfirmReset}
        onCancel={onCancelReset}
      />
      <ImeAssistBar
        visible={imeVisible}
        keyboardOffset={keyboardOffset}
        charCount={charCount}
        firstIssue={firstIssue}
        onApplyIssue={onApplyIssue}
        onQuickClosing={onQuickClosing}
      />
      {mounted && (
        <Suspense fallback={null}>
          <MobileMiniPreview
            toName={state.toName}
            title={state.title}
            body={state.body}
            bgColor={state.style.bgColor}
            textColor={state.style.textColor}
          />
        </Suspense>
      )}
    </>
  );
}
