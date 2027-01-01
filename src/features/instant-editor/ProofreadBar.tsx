import type { ProofreadIssue, ProofreadKind } from '../../core/proofreadTypes';

interface ProofreadBarProps {
  readable: boolean;
  contrastRatio: number;
  issues: readonly ProofreadIssue[];
  onFixContrast: () => void;
  onApplyIssue: (issue: ProofreadIssue) => void;
}

const KIND_BADGES: Record<ProofreadKind, string> = {
  char_repeat: '誤字',
  particle_dup: '助詞',
  redundant: '重言',
  tone: '敬語',
  taboo: '忌み言葉',
  blaming: 'Iメッセージ',
  monotone: 'リズム',
  word_repeat: '語句重複',
  quiet: '静音配慮',
};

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
            {issues.map((issue) => {
              const badge = KIND_BADGES[issue.kind] ?? '提案';
              return issue.original ? (
                <button
                  key={issue.id}
                  type="button"
                  className="proofread-fix"
                  data-testid="proofread-fix"
                  data-kind={issue.kind}
                  onClick={() => onApplyIssue(issue)}
                  title={issue.message}
                >
                  [{badge}]「{issue.original}」→「{issue.replacement}」
                </button>
              ) : (
                <span key={issue.id} className="proofread-note" data-kind={issue.kind}>
                  [{badge}] {issue.message}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
