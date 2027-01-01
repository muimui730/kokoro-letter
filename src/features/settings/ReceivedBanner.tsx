interface ReceivedBannerProps {
  visible: boolean;
  onReset: () => void;
}

export function ReceivedBanner({ visible, onReset }: ReceivedBannerProps) {
  if (!visible) {
    return null;
  }

  return (
    <div className="received-banner" role="region" aria-label="届いた手紙" data-testid="received-banner">
      <p className="received-banner__text">あなた宛ての手紙が届いています。</p>
      <button type="button" className="received-banner__btn" onClick={onReset}>
        自分も手紙を書く
      </button>
    </div>
  );
}
