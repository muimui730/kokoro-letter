import { useEffect, useRef, useState, type PointerEvent } from 'react';

interface PngFallbackModalProps {
  blob: Blob;
  onClose: () => void;
}

function isOutsideRect(e: PointerEvent<HTMLDialogElement>, el: HTMLDialogElement): boolean {
  const r = el.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
}

export function PngFallbackModal({ blob, onClose }: PngFallbackModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const [imgUrl, setImgUrl] = useState('');

  useEffect(() => {
    const el = dialogRef.current;
    if (el && !el.open) {
      el.showModal();
    }
  }, []);

  useEffect(() => {
    const url = URL.createObjectURL(blob);
    setImgUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [blob]);

  return (
    <dialog
      ref={dialogRef}
      className="png-fallback-dialog"
      aria-labelledby="png-fallback-title"
      data-testid="png-fallback-modal"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        pressedOutsideRef.current = dialogRef.current ? isOutsideRect(e, dialogRef.current) : false;
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && dialogRef.current && isOutsideRect(e, dialogRef.current)) {
          onClose();
        }
      }}
    >
      <div className="png-fallback">
        <header className="settings-modal__header">
          <h2 id="png-fallback-title">手紙画像の保存・コピー</h2>
          <button
            type="button"
            className="sheet-close"
            data-testid="close-png-fallback"
            onClick={onClose}
          >
            閉じる
          </button>
        </header>

        <p className="png-fallback__hint">
          画像を長押し（PCは右クリック）して「写真に追加」や「画像をコピー」ができます
        </p>

        {imgUrl && (
          <img
            src={imgUrl}
            alt="保存用の手紙画像"
            className="png-fallback__img"
            data-testid="png-fallback-img"
          />
        )}

        <div className="png-fallback__actions">
          <a href={imgUrl || undefined} download="kokoro-letter.png" className="btn-save-png">
            直接保存
          </a>
        </div>
      </div>
    </dialog>
  );
}

export default PngFallbackModal;
