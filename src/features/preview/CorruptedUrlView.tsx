interface CorruptedUrlViewProps {
  onStartNew: () => void;
}

export function CorruptedUrlView({ onStartNew }: CorruptedUrlViewProps) {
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
