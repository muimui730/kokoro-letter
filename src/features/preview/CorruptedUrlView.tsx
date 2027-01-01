interface CorruptedUrlViewProps {
  reason?: string;
  onStartNew: () => void;
}

interface ReasonGuidance {
  summary: string;
  hint: string;
}

const REASON_GUIDANCE_MAP: Record<string, ReasonGuidance> = {
  checksum_mismatch: {
    summary: '共有リンクの検証コードが一致しませんでした。',
    hint: 'リンク末尾の文字列が途中で切れているか、コピー時に文字が欠けた可能性があります。送り主にリンク全体の再送をお願いしてください。',
  },
  missing_checksum: {
    summary: '共有リンクの末尾（検証コード）が見つかりませんでした。',
    hint: 'メッセージアプリ等でURLの後半が省略・分割されている可能性があります。完全なURLを開き直してください。',
  },
  v4_decode_failed: {
    summary: '圧縮された手紙データを復元できませんでした。',
    hint: 'リンクの一部が破損しているか、未対応のブラウザ環境で開かれた可能性があります。最新のブラウザで再度お試しください。',
  },
  unknown_template: {
    summary: '指定されたテンプレート情報が見つかりませんでした。',
    hint: 'リンク内のテンプレートIDが誤っているか、古い形式のURLである可能性があります。',
  },
  legacy_invalid: {
    summary: '旧バージョンの共有データが正しく読み込めませんでした。',
    hint: '古いまたは不完全な共有データの可能性があります。送り主に最新のリンクで再作成をお願いしてください。',
  },
  empty_or_too_long: {
    summary: '手紙データが空、または許容サイズを超えています。',
    hint: 'URLが正しく貼り付けられているか確認のうえ、送り主に再送をご依頼ください。',
  },
  decompress_failed: {
    summary: '共有データの展開に失敗しました。',
    hint: 'URLの途中に余分な空白や改行が入っていないかご確認ください。',
  },
};

const DEFAULT_GUIDANCE: ReasonGuidance = {
  summary: '共有リンクの形式を正しく認識できませんでした。',
  hint: '古いまたは不完全な共有データの可能性があります。送り主にリンクの再送をお願いするか、新しい手紙を作成してください。',
};

function getReasonGuidance(reason?: string): ReasonGuidance {
  if (!reason) return DEFAULT_GUIDANCE;
  return REASON_GUIDANCE_MAP[reason] ?? DEFAULT_GUIDANCE;
}

export function CorruptedUrlView({ reason, onStartNew }: CorruptedUrlViewProps) {
  const guidance = getReasonGuidance(reason);

  return (
    <section
      className="corrupted-card"
      role="alert"
      data-testid="corrupted-url-view"
    >
      <h2 className="corrupted-card__title">手紙のURLを正しく読み込めませんでした</h2>
      <p className="corrupted-card__desc">
        共有リンクが途中で切れているか、データが破損している可能性があります。送り主にリンクの再送をお願いするか、新しい手紙を作成してください。
      </p>
      <div className="corrupted-card__reason" data-testid="corrupted-reason">
        <p className="corrupted-card__reason-summary">{guidance.summary}</p>
        <p className="corrupted-card__reason-hint">{guidance.hint}</p>
      </div>
      <button
        type="button"
        className="btn-open-envelope"
        data-testid="recover-new-letter"
        onClick={onStartNew}
      >
        新しい手紙を書く
      </button>
    </section>
  );
}

export default CorruptedUrlView;
