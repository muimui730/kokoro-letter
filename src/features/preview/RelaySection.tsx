import { useState, type FormEvent } from 'react';
import type { RelayEntry } from '../../core/letter';

export interface RelaySectionProps {
  entries: readonly RelayEntry[];
  onAddRelay: (entry: RelayEntry) => void;
  shareUrl?: string;
  maxEntries?: number;
}

const DEFAULT_MAX_ENTRIES = 6;

export default function RelaySection({
  entries,
  onAddRelay,
  shareUrl,
  maxEntries = DEFAULT_MAX_ENTRIES,
}: RelaySectionProps) {
  const [fromName, setFromName] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const canAdd = entries.length < maxEntries;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = fromName.trim();
    const cleanMessage = message.trim();
    if (!canAdd || !cleanName || !cleanMessage) return;

    onAddRelay({ fromName: cleanName, message: cleanMessage });
    setFromName('');
    setMessage('');
    setJustAdded(true);
    setCopied(false);
  };

  const handleCopyRelayUrl = async () => {
    const targetUrl = shareUrl || (typeof window !== 'undefined' ? window.location.href : '');
    if (!targetUrl) return;
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
    } catch {
      const el = document.createElement('textarea');
      el.value = targetUrl;
      el.setAttribute('readonly', '');
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
    }
  };

  return (
    <section
      data-testid="relay-section"
      aria-label="ミニ寄せ書きリレー"
      style={{
        marginTop: 18,
        padding: 16,
        borderRadius: 16,
        background: '#fffdf9',
        border: '1px solid #e4d8ca',
        boxShadow: '0 4px 14px rgba(42, 30, 20, 0.04)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
        <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#27221f' }}>
          ミニ寄せ書きリレー
        </h2>
        <span
          style={{
            fontSize: 11,
            fontWeight: 800,
            padding: '3px 10px',
            borderRadius: 999,
            background: '#fceae4',
            color: '#963322',
          }}
        >
          {entries.length} / {maxEntries}件
        </span>
      </div>

      <p style={{ margin: '0 0 12px', fontSize: 12, color: '#655b55' }}>
        ひとこと追記してURLを次の人へ回すだけで、登録不要のミニ寄せ書きが完成します（最大{maxEntries}名）。
      </p>

      {entries.length > 0 && (
        <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 12px', display: 'grid', gap: 8 }}>
          {entries.map((item, idx) => (
            <li
              key={`${item.fromName}-${idx}`}
              style={{
                padding: '10px 12px',
                borderRadius: 12,
                background: '#faf5ee',
                border: '1px solid #eadfd2',
              }}
            >
              <p style={{ margin: '0 0 4px', fontSize: 13, color: '#27221f', whiteSpace: 'pre-wrap' }}>
                {item.message}
              </p>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#8a5a44' }}>— {item.fromName}</span>
            </li>
          ))}
        </ul>
      )}

      {canAdd ? (
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 8 }}>
          <input
            type="text"
            value={fromName}
            onChange={(e) => setFromName(e.target.value)}
            placeholder="お名前（例：さき、営業チーム 佐藤）"
            maxLength={30}
            required
            aria-label="寄せ書きのお名前"
            style={{
              width: '100%',
              padding: '9px 11px',
              borderRadius: 10,
              border: '1px solid #e4d8ca',
              fontSize: 13,
              background: '#ffffff',
              color: '#27221f',
            }}
          />
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="ひとことメッセージを追記（最大140文字）"
            maxLength={140}
            rows={2}
            required
            aria-label="寄せ書きメッセージ"
            style={{
              width: '100%',
              padding: '9px 11px',
              borderRadius: 10,
              border: '1px solid #e4d8ca',
              fontSize: 13,
              background: '#ffffff',
              color: '#27221f',
              resize: 'vertical',
            }}
          />
          <button
            type="submit"
            style={{
              border: 'none',
              borderRadius: 999,
              padding: '10px 16px',
              background: '#c4533e',
              color: '#ffffff',
              fontSize: 13,
              fontWeight: 800,
              cursor: 'pointer',
              minHeight: 42,
            }}
          >
            寄せ書きに追記する
          </button>
        </form>
      ) : (
        <p style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 700, color: '#963322' }}>
          {maxEntries}名分の温かいメッセージが揃いました！下のボタンからURLを届けましょう。
        </p>
      )}

      {(entries.length > 0 || justAdded) && (
        <div style={{ marginTop: 10 }}>
          <button
            type="button"
            onClick={handleCopyRelayUrl}
            style={{
              width: '100%',
              border: '1.5px solid #06c755',
              borderRadius: 999,
              padding: '10px 14px',
              background: copied ? '#06c755' : '#eefbf2',
              color: copied ? '#ffffff' : '#136b37',
              fontSize: 13,
              fontWeight: 800,
              cursor: 'pointer',
              minHeight: 42,
            }}
          >
            {copied
              ? 'コピーしました！次の人へLINEで送ろう'
              : '追記したリレーURLをコピーして次の人へ渡す'}
          </button>
        </div>
      )}
    </section>
  );
}
