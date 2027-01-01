import type { DiagnosisTip, LetterWarmthStatus } from '../../core/suggestTypes';

interface ContextTipBarProps {
  tip: DiagnosisTip;
  status: LetterWarmthStatus;
  issueCount?: number;
  onApply: () => void;
}

export function ContextTipBar({ tip, status, issueCount = 0, onApply }: ContextTipBarProps) {
  return (
    <div className="context-tip" role="status" data-testid="context-tip">
      <div className="context-tip__info">
        {issueCount > 0 ? (
          <span className="context-tip__badge">
            校正提案が {issueCount} 件あります（上のボタンで1タップ修正できます）
          </span>
        ) : (
          <>
            <span className="context-tip__badge">{tip.axisLabel}</span>
            <span className="context-tip__scores">
              温かさ{status.warmth ? '◎' : '○'} / 具体性{status.specificity ? '◎' : '○'} / 安心感
              {status.lowBurden ? '◎' : '○'}
            </span>
          </>
        )}
      </div>
      <button
        type="button"
        className="context-tip__btn"
        data-testid="apply-context-tip"
        onClick={onApply}
      >
        + {tip.actionLabel}
      </button>
    </div>
  );
}
