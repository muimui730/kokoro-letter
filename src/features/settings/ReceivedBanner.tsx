import { useEffect, useState } from 'react';

interface ReceivedBannerProps {
  visible: boolean;
  onQuickReply: () => void;
  onReset: () => void;
}

const QUICK_REACTIONS = [
  { id: 'read', label: '♡ 読んだよ！', message: '手紙読んだよ！ありがとう♡' },
  { id: 'cheered', label: 'ありがとう、元気出たよ', message: '手紙ありがとう！すごく元気が出たよ。' },
  { id: 'treasure', label: '大切にするね', message: '素敵な手紙をありがとう。大切にするね！' },
] as const;

function copyFallback(text: string): void {
  if (typeof document === 'undefined') return;
  const el = document.createElement('textarea');
  el.value = text;
  el.setAttribute('readonly', '');
  el.style.position = 'fixed';
  el.style.opacity = '0';
  document.body.appendChild(el);
  el.select();
  document.execCommand('copy');
  el.remove();
}

export function ReceivedBanner({ visible, onQuickReply, onReset }: ReceivedBannerProps) {
  const [notice, setNotice] = useState('');
  const [lastReaction, setLastReaction] = useState('');

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(''), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  if (!visible) {
    return null;
  }

  function handleReaction(message: string): void {
    setLastReaction(message);
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard
        .writeText(message)
        .then(() => setNotice('リアクションをコピーしました！このままLINEに貼れます'))
        .catch(() => {
          copyFallback(message);
          setNotice('リアクションをコピーしました！このままLINEに貼れます');
        });
      return;
    }
    copyFallback(message);
    setNotice('リアクションをコピーしました！このままLINEに貼れます');
  }

  return (
    <div className="received-banner" role="region" aria-label="届いた手紙" data-testid="received-banner">
      <div style={{ flex: '1 1 260px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <p className="received-banner__text">あなた宛ての手紙が届いています。</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          {QUICK_REACTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="received-banner__btn received-banner__btn--sub"
              data-testid="quick-reaction-btn"
              style={{ padding: '5px 10px', fontSize: 12, borderRadius: 999 }}
              onClick={() => handleReaction(item.message)}
            >
              {item.label}
            </button>
          ))}
        </div>
        {notice && (
          <p role="status" aria-live="polite" style={{ margin: 0, fontSize: 12, color: '#1b5c34', fontWeight: 600 }}>
            {notice}{' '}
            {lastReaction && (
              <a
                href={`https://line.me/R/share?text=${encodeURIComponent(lastReaction)}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#06c755', fontWeight: 700, textDecoration: 'underline', marginLeft: 6 }}
              >
                LINEで送る
              </a>
            )}
          </p>
        )}
      </div>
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

export default ReceivedBanner;
