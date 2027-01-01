import { useEffect, useState } from 'react';
import type { LetterState } from '../../core/letter';
import { useShareLinks } from './useShareLinks';

interface ShareBarProps {
  state: LetterState;
  routePath: string;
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

export function ShareBar({ state, routePath }: ShareBarProps) {
  const { shareUrl, lineHref, xHref, tooLongForUrl } = useShareLinks(state, routePath);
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
      <p className="share-bar__status" role="status" aria-live="polite" data-testid="copy-status">
        {status || '入力ゼロでも、このまま上のボタンから即送信できます'}
      </p>
    </div>
  );
}

export default ShareBar;
