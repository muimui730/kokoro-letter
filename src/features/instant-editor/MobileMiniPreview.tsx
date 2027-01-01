import { useEffect, useState } from 'react';

interface MobileMiniPreviewProps {
  toName?: string;
  title?: string;
  body?: string;
  bgColor?: string;
  textColor?: string;
  targetSelector?: string;
}

export function MobileMiniPreview({
  toName,
  title,
  body,
  bgColor = '#FFF8F6',
  textColor = '#352627',
  targetSelector = '.letter-card',
}: MobileMiniPreviewProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;
    const target = document.querySelector(targetSelector);
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setVisible(!entry.isIntersecting);
      },
      { threshold: 0.12 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [targetSelector]);

  if (!visible) return null;

  function handleBackToCard(): void {
    const target = document.querySelector(targetSelector);
    if (!target) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  }

  const snippet = (title || body || toName || '作成中の便箋').replace(/\s+/g, ' ').slice(0, 26);

  return (
    <aside
      className="mobile-mini-preview"
      data-testid="mobile-mini-preview"
      aria-label="ミニプレビュー"
    >
      <div
        className="mobile-mini-preview__swatch"
        style={{ backgroundColor: bgColor, color: textColor }}
        aria-hidden="true"
      >
        <span>{(toName || '便箋').slice(0, 4)}</span>
      </div>
      <div className="mobile-mini-preview__text">
        <span className="mobile-mini-preview__label">プレビュー中</span>
        <strong className="mobile-mini-preview__snippet">{snippet}</strong>
      </div>
      <button
        type="button"
        className="mobile-mini-preview__btn"
        data-testid="back-to-card-btn"
        onClick={handleBackToCard}
      >
        ↑ 便箋へ戻る
      </button>
    </aside>
  );
}

export default MobileMiniPreview;
