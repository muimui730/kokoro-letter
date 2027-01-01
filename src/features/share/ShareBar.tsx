import { lazy, Suspense, useEffect, useState } from 'react';
import type { LetterState, RelayEntry } from '../../core/letter';
import { TEASER_PRESETS, type TeaserPresetId } from '../../core/shareUrl';
import { useShareLinks } from './useShareLinks';

const QrShareModal = lazy(() => import('./QrShareModal'));
const RelaySection = lazy(() => import('../preview/RelaySection'));

interface ShareBarProps {
  state: LetterState;
  routePath: string;
  readOnly?: boolean;
  onAddRelay?: (entry: RelayEntry) => void;
}

function copyViaFallback(text: string): boolean {
  if (typeof document === 'undefined') return false;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  textarea.remove();
  return ok;
}

export function ShareBar({ state, routePath, readOnly = false, onAddRelay }: ShareBarProps) {
  const [teaser, setTeaser] = useState<TeaserPresetId>('none');
  const [includeHashtag, setIncludeHashtag] = useState(true);
  const [qrOpen, setQrOpen] = useState(false);
  const [relayOpen, setRelayOpen] = useState(false);
  const { shareUrl, lineHref, xHref, tooLongForUrl } = useShareLinks(state, routePath, {
    teaser,
    includeHashtag,
  });
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(''), 2600);
    return () => clearTimeout(timer);
  }, [status]);

  function handleCopy(): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard
        .writeText(shareUrl)
        .then(() =>
          setStatus(`URLをコピーしました（${shareUrl.length}文字）！LINEやDMにそのまま貼れます`)
        )
        .catch(() => {
          copyViaFallback(shareUrl);
          setStatus(`URLをコピーしました（${shareUrl.length}文字）！`);
        });
      return;
    }
    copyViaFallback(shareUrl);
    setStatus(`URLをコピーしました（${shareUrl.length}文字）！`);
  }

  async function handleSavePngQuick(): Promise<void> {
    const { downloadLetterPng } = await import('../preview/pngExportService');
    await downloadLetterPng(state);
  }

  async function handleSaveStoryPng(): Promise<void> {
    setStatus('ストーリーズ用 9:16 PNGを作成中…');
    const { downloadStoryPng } = await import('../preview/pngExportService');
    const res = await downloadStoryPng(state);
    setStatus(
      res.ok
        ? 'ストーリーズ用（1080×1920）PNGを保存しました！'
        : 'アプリ内ブラウザのため長押し保存かSafari/Chromeでお試しください'
    );
  }

  return (
    <div className="share-bar" aria-label="SNSへ即投稿">
      {tooLongForUrl && (
        <div className="url-limit-guide" role="status" data-testid="url-limit-warning">
          <span>
            長文・装飾が多いため、画像（PNG）として保存してLINE/Xで送るのがおすすめです
          </span>
          <button type="button" className="url-limit-guide__btn" onClick={handleSavePngQuick}>
            画像保存 (PNG)
          </button>
        </div>
      )}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 6,
          marginBottom: 8,
          fontSize: 12,
        }}
      >
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span style={{ color: 'var(--muted)', fontWeight: 700 }}>開封前ひと言:</span>
          <select
            value={teaser}
            aria-label="開封前ひと言プリセット"
            data-testid="share-teaser-select"
            onChange={(e) => setTeaser(e.target.value as TeaserPresetId)}
            style={{
              border: '1px solid var(--border)',
              borderRadius: 8,
              padding: '4px 8px',
              fontSize: 12,
              background: '#fffdfb',
            }}
          >
            {TEASER_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <label
          className="share-option-toggle"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}
        >
          <input
            type="checkbox"
            checked={includeHashtag}
            data-testid="share-hashtag-toggle"
            onChange={(e) => setIncludeHashtag(e.target.checked)}
          />
          <span>#こころレター</span>
        </label>
      </div>

      {state.body.trim().length === 0 && (
        <p className="empty-body-hint" role="status">
          本文が空のままです。ひとこと入力するか、上のおまかせ文例をタップするとすぐ送れます
        </p>
      )}

      <div className="share-bar__buttons">
        <a
          href={lineHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-share btn-share--line"
          data-testid="share-line"
        >
          LINEで送る
        </a>
        <a
          href={xHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-share btn-share--x"
          data-testid="share-x"
        >
          Xでポスト
        </a>
        <button
          type="button"
          className="btn-share btn-share--copy"
          data-testid="copy-url"
          data-share-url={shareUrl}
          onClick={handleCopy}
        >
          URLコピー
        </button>
      </div>

      <div className="share-bar__more">
        <span className="share-bar__more-label">もっと活用する</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            className="opt-btn"
            data-testid="open-qr-modal"
            onClick={() => setQrOpen(true)}
          >
            ギフト札QR
          </button>
          <button
            type="button"
            className="opt-btn"
            data-testid="save-story-png"
            onClick={handleSaveStoryPng}
          >
            ストーリーズ 9:16 PNG
          </button>
          {onAddRelay && (
            <button
              type="button"
              className="opt-btn"
              data-testid="toggle-relay-btn"
              onClick={() => setRelayOpen((v) => !v)}
            >
              {relayOpen ? 'ミニ寄せ書きを閉じる' : '👥 寄せ書きリレー'}
            </button>
          )}
        </div>
      </div>

      <p className="share-bar__status" role="status" aria-live="polite" data-testid="copy-status">
        {status || '入力ゼロでも、このまま上のボタンから即送信できます'}
      </p>

      {onAddRelay &&
        (relayOpen || readOnly || (state.relayEntries?.length ?? 0) > 0) && (
          <Suspense fallback={null}>
            <RelaySection
              entries={state.relayEntries ?? []}
              shareUrl={shareUrl}
              onAddRelay={onAddRelay}
            />
          </Suspense>
        )}

      {qrOpen && (
        <Suspense fallback={null}>
          <QrShareModal
            shareUrl={shareUrl}
            toName={state.toName}
            title={state.title}
            onClose={() => setQrOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default ShareBar;
