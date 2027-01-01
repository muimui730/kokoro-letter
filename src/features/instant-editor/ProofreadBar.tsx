import type { ProofreadIssue } from '../../core/proofreadTypes';

interface ProofreadBarProps {
  readable: boolean;
  contrastRatio: number;
  issues: readonly ProofreadIssue[];
  onFixContrast: () => void;
  onApplyIssue: (issue: ProofreadIssue) => void;
}

export function ProofreadBar({
  readable,
  contrastRatio,
  issues,
  onFixContrast,
  onApplyIssue,
}: ProofreadBarProps) {
  return (
    <>
      {!readable && (
        <div className="contrast-alert" role="alert" data-testid="contrast-warning">
          <span>
            文字が読みにくくなっています（コントラスト比 {contrastRatio.toFixed(1)}:1 / 推奨 4.5:1以上）
          </span>
          <button type="button" className="contrast-alert__btn" onClick={onFixContrast}>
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
                  onClick={() => onApplyIssue(issue)}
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
    </>
  );
}
