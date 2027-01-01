import type { DiagnosisTip, LetterWarmthStatus } from '../../core/suggestTypes';

interface ContextTipBarProps {
  tip: DiagnosisTip;
  status: LetterWarmthStatus;
  onApply: () => void;
}

export function ContextTipBar({ tip, status, onApply }: ContextTipBarProps) {
  return (
    <div className="context-tip" role="status" data-testid="context-tip">
      <div className="context-tip__info">
        <span className="context-tip__badge">{tip.axisLabel}</span>
        <span className="context-tip__scores">
          温かさ{status.warmth ? '◎' : '○'} / 具体性{status.specificity ? '◎' : '○'} / 安心感
          {status.lowBurden ? '◎' : '○'}
        </span>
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
