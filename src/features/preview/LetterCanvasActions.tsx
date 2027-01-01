import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { LetterState } from '../../core/letter';

const PngFallbackModal = lazy(() => import('./PngFallbackModal'));
const WashiFilterDefs = lazy(() => import('./WashiFilterDefs'));

interface LetterCanvasActionsProps {
  state: LetterState;
  readOnly: boolean;
  onPreviewEnvelope?: () => void;
}

export function LetterCanvasActions({
  state,
  readOnly,
  onPreviewEnvelope,
}: LetterCanvasActionsProps) {
  const [saving, setSaving] = useState(false);
  const [fallbackBlob, setFallbackBlob] = useState<Blob | null>(null);
  const [pngStatus, setPngStatus] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { shape, fontFamily } = state.style;
  const needsFilter = shape === 'washi' || shape === 'goldfoil' || shape === 'kintsugi';

  useEffect(() => {
    if (fontFamily !== 'handwriting') return;
    void import('./fontLoader').then(({ loadHandwritingFont }) => loadHandwritingFont());
  }, [fontFamily]);

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  function showStatus(msg: string): void {
    setPngStatus(msg);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setPngStatus(''), 3000);
  }

  async function runAction(mode: 'download' | 'share'): Promise<void> {
    if (saving) return;
    setSaving(true);
    try {
      const svc = await import('./pngExportService');
      const res = mode === 'share' ? await svc.shareLetterPng(state) : await svc.downloadLetterPng(state);
      if (res.fallbackSuggested || !res.ok) setFallbackBlob(res.blob);
    } finally {
      setSaving(false);
    }
  }

  function handleCopyPng(): void {
    if (saving) return;
    setSaving(true);
    const canWrite = Boolean(
      typeof navigator !== 'undefined' &&
        typeof navigator.clipboard?.write === 'function' &&
        typeof ClipboardItem !== 'undefined' &&
        (typeof ClipboardItem.supports !== 'function' || ClipboardItem.supports('image/png'))
    );
    const blobPromise = import('./pngExportService').then((m) => m.generateLetterPngBlob(state));
    const openFallback = () =>
      blobPromise.then(setFallbackBlob).catch(() => showStatus('画像の生成に失敗しました'));

    if (canWrite) {
      try {
        void navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })])
          .then(() => showStatus('画像をコピーしました！PC版LINE等に Ctrl+V で貼れます'))
          .catch(openFallback)
          .finally(() => setSaving(false));
        return;
      } catch {
        // Fallback below
      }
    }
    void openFallback().finally(() => setSaving(false));
  }

  return (
    <>
      <div className="letter-card__actions">
        {!readOnly && onPreviewEnvelope && (
          <button type="button" className="btn-save-png" data-testid="preview-envelope" onClick={onPreviewEnvelope}>
            封筒プレビュー
          </button>
        )}
        <button type="button" className="btn-save-png" data-testid="save-png" disabled={saving} onClick={() => runAction('download')}>
          {saving ? '書き出し中…' : '画像保存 (PNG)'}
        </button>
        <button type="button" className="btn-save-png" data-testid="copy-png" disabled={saving} onClick={handleCopyPng}>
          画像をコピー
        </button>
        <button type="button" className="btn-save-png" disabled={saving} onClick={() => runAction('share')}>
          画像でシェア
        </button>
      </div>

      {pngStatus && <p className="letter-card__status" role="status" aria-live="polite" data-testid="png-status">{pngStatus}</p>}
      {needsFilter && (
        <Suspense fallback={null}>
          <WashiFilterDefs />
        </Suspense>
      )}
      <Suspense fallback={null}>
        {fallbackBlob && <PngFallbackModal blob={fallbackBlob} onClose={() => setFallbackBlob(null)} />}
      </Suspense>
    </>
  );
}

export default LetterCanvasActions;
