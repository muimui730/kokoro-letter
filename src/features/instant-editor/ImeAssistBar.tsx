import type { ProofreadIssue } from '../../core/proofreadTypes';

interface ImeAssistBarProps {
  visible: boolean;
  keyboardOffset: number;
  charCount: number;
  firstIssue?: ProofreadIssue;
  onApplyIssue: (issue: ProofreadIssue) => void;
  onQuickClosing: () => void;
}

export function ImeAssistBar({
  visible,
  keyboardOffset,
  charCount,
  firstIssue,
  onApplyIssue,
  onQuickClosing,
}: ImeAssistBarProps) {
  if (!visible) return null;

  return (
    <div
      className="ime-assist-bar"
      style={keyboardOffset > 0 ? { bottom: `${keyboardOffset}px` } : undefined}
    >
      <span>{charCount}文字</span>
      {firstIssue?.original ? (
        <button
          type="button"
          className="ime-assist-bar__fix"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onApplyIssue(firstIssue)}
        >
          修正: {firstIssue.replacement}
        </button>
      ) : (
        <button
          type="button"
          className="ime-assist-bar__chip"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onQuickClosing}
        >
          + 結びを追加
        </button>
      )}
    </div>
  );
}
