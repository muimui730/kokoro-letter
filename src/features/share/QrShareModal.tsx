import { useEffect, useMemo, useRef } from 'react';
import { renderQrSvg } from '../../core/qrEncoder';

interface QrShareModalProps {
  shareUrl: string;
  toName: string;
  title: string;
  onClose: () => void;
}

export function QrShareModal({ shareUrl, toName, title, onClose }: QrShareModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open && typeof dialog.showModal === 'function') {
      dialog.showModal();
    }
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  const qrResult = useMemo(() => {
    try {
      const svg = renderQrSvg(shareUrl, `${title || 'こころレター'}のQRコード`);
      return { ok: true as const, svg, dataUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` };
    } catch {
      return { ok: false as const, svg: '', dataUrl: '' };
    }
  }, [shareUrl, title]);

  function handleDownloadSvg(): void {
    if (!qrResult.ok) return;
    const blob = new Blob([qrResult.svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    try {
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kokoro-letter-qr.svg';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }

  function handlePrintGiftTag(): void {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="settings-modal-dialog"
      data-testid="qr-modal"
      aria-label="ギフト札用QRコード"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="settings-modal" style={{ textAlign: 'center' }}>
        <div className="settings-modal__header">
          <h2>ギフト札・オフラインQR</h2>
          <button type="button" className="sheet-close" onClick={onClose}>
            閉じる
          </button>
        </div>

        <p style={{ margin: '0 0 12px', fontSize: 12, color: 'var(--muted)' }}>
          外部サーバー通信ゼロで端末内生成。スマホのカメラでそのまま手紙が開きます。
        </p>

        {qrResult.ok ? (
          <>
            <div
              style={{
                display: 'inline-flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
                padding: '14px 18px',
                border: '1px dashed var(--border)',
                borderRadius: 14,
                background: '#fffdfb',
                marginBottom: 14,
              }}
            >
              {toName && <span style={{ fontSize: 12, fontWeight: 700 }}>{toName}</span>}
              <img
                src={qrResult.dataUrl}
                alt={`${title || 'こころレター'}のQRコード`}
                width={200}
                height={200}
                style={{ display: 'block', imageRendering: 'pixelated' }}
              />
              <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                {title || 'こころレター'} — カメラで読み取って開封
              </span>
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-share btn-share--copy"
                data-testid="download-qr-svg"
                onClick={handleDownloadSvg}
              >
                SVG保存
              </button>
              <button
                type="button"
                className="btn-share btn-share--line"
                data-testid="print-qr-tag"
                onClick={handlePrintGiftTag}
              >
                ギフト札用に印刷
              </button>
            </div>
          </>
        ) : (
          <p role="status" style={{ fontSize: 13, color: '#9e3927', margin: '12px 0' }}>
            本文が長いためQRコードの上限を超えました。少し短くするか、URL共有・PNG保存をご利用ください。
          </p>
        )}
      </div>
    </dialog>
  );
}

export default QrShareModal;
