interface ReceivedBannerProps {
  visible: boolean;
  onQuickReply: () => void;
  onReset: () => void;
}

export function ReceivedBanner({ visible, onQuickReply, onReset }: ReceivedBannerProps) {
  if (!visible) {
    return null;
  }

  return (
    <div className="received-banner" role="region" aria-label="届いた手紙" data-testid="received-banner">
      <p className="received-banner__text">あなた宛ての手紙が届いています。</p>
      <div className="received-banner__actions">
        <button
          type="button"
          className="received-banner__btn"
          data-testid="reply-quick"
          onClick={onQuickReply}
        >
          3秒でお返事を書く
        </button>
        <button
          type="button"
          className="received-banner__btn received-banner__btn--sub"
          onClick={onReset}
        >
          新しく手紙を書く
        </button>
      </div>
    </div>
  );
}
