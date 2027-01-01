import { lazy, Suspense, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { getFontStack, type LetterState } from '../../core/letter';

const PlacedStampsLayer = lazy(() => import('./PlacedStampsLayer'));

interface LetterCanvasProps {
  state: LetterState;
  readOnly?: boolean;
  selectedStampId: string | null;
  onSelectStamp?: (id: string | null) => void;
  onMoveStamp?: (id: string, x: number, y: number) => void;
  onScaleStamp?: (id: string, delta: number) => void;
  onRotateStamp?: (id: string, delta: number) => void;
  onRemoveStamp?: (id: string) => void;
  onPreviewEnvelope?: () => void;
}

export function LetterCanvas({
  state,
  readOnly = false,
  selectedStampId,
  onSelectStamp,
  onMoveStamp,
  onScaleStamp,
  onRotateStamp,
  onRemoveStamp,
  onPreviewEnvelope,
}: LetterCanvasProps) {
  const [saving, setSaving] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);

  const { style } = state;
  const cardStyle = {
    '--paper-bg': style.bgColor,
    '--paper-ink': style.textColor,
    '--paper-font': getFontStack(style.fontFamily),
    '--paper-size': `${style.fontSize}px`,
    '--paper-align': style.textAlign,
    '--paper-line': style.lineSpacing === 'relaxed' ? '2.15' : '1.82',
  } as CSSProperties;

  function toNormalizedCoords(clientX: number, clientY: number): { x: number; y: number } | null {
    const el = cardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = Math.min(0.94, Math.max(0.06, (clientX - rect.left) / rect.width));
    const y = Math.min(0.94, Math.max(0.06, (clientY - rect.top) / rect.height));
    return { x, y };
  }

  function handlePointerMove(e: PointerEvent<HTMLElement>): void {
    if (readOnly || !draggingId || !onMoveStamp) return;
    const coords = toNormalizedCoords(e.clientX, e.clientY);
    if (coords) onMoveStamp(draggingId, coords.x, coords.y);
  }

  function handleCardTap(e: PointerEvent<HTMLElement>): void {
    if (readOnly || draggingId || !selectedStampId || !onMoveStamp) return;
    if ((e.target as HTMLElement).closest('.placed-stamp, .letter-card__actions')) return;
    const coords = toNormalizedCoords(e.clientX, e.clientY);
    if (coords) onMoveStamp(selectedStampId, coords.x, coords.y);
  }

  async function handleSavePng(): Promise<void> {
    if (saving) return;
    setSaving(true);
    try {
      const { downloadLetterPng } = await import('./renderLetterCanvas');
      await downloadLetterPng(state);
    } finally {
      setSaving(false);
    }
  }

  async function handleSharePng(): Promise<void> {
    if (saving) return;
    setSaving(true);
    try {
      const { shareLetterPng } = await import('./renderLetterCanvas');
      await shareLetterPng(state);
    } finally {
      setSaving(false);
    }
  }

  const shapeClass = [
    'letter-card',
    `letter-card--${style.shape}`,
    style.aspectRatio === '1:1' ? 'letter-card--square' : 'letter-card--portrait',
    style.writingMode === 'vertical' ? 'letter-card--vertical' : '',
    style.frameDecor !== 'none' ? `letter-card--decor-${style.frameDecor}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article
      ref={cardRef}
      className={shapeClass}
      style={cardStyle}
      data-testid="letter-preview"
      data-bg-color={style.bgColor.toUpperCase()}
      data-writing-mode={style.writingMode}
      data-envelope-ritual={style.envelopeRitual}
      onPointerMove={handlePointerMove}
      onPointerUp={() => setDraggingId(null)}
      onPointerCancel={() => setDraggingId(null)}
      onPointerDown={handleCardTap}
    >
      {style.shape === 'ribbon' && <div className="letter-card__ribbon" aria-hidden="true" />}

      <div className="letter-card__content">
        <header className="letter-card__header">
          <p className="letter-card__to">{state.toName || '大切なあなたへ'}</p>
          <h2 className="letter-card__title">{state.title || 'ありがとうの手紙'}</h2>
        </header>

        <div className="letter-card__body" data-testid="letter-body">
          {state.body || 'ここに感謝の言葉が入ります。'}
        </div>

        {state.psText && (
          <p className="letter-card__ps" data-testid="letter-ps">
            {state.psText}
          </p>
        )}
      </div>

      {state.stamps.length > 0 && (
        <Suspense fallback={null}>
          <PlacedStampsLayer
            stamps={state.stamps}
            readOnly={readOnly}
            selectedStampId={selectedStampId}
            onSelectStamp={onSelectStamp}
            onStartDrag={setDraggingId}
            onScaleStamp={onScaleStamp}
            onRotateStamp={onRotateStamp}
            onRemoveStamp={onRemoveStamp}
          />
        </Suspense>
      )}

      <footer className="letter-card__footer">
        <span className="letter-card__from">{state.fromName || '心をこめて'}</span>
        <span className="letter-card__stamp" aria-label={`印鑑 ${state.stamp || '感謝'}`}>
          {(state.stamp || '感謝').slice(0, 2)}
        </span>
      </footer>

      <div className="letter-card__actions">
        {!readOnly && onPreviewEnvelope && (
          <button
            type="button"
            className="btn-save-png"
            data-testid="preview-envelope"
            onClick={onPreviewEnvelope}
          >
            封筒プレビュー
          </button>
        )}
        <button
          type="button"
          className="btn-save-png"
          data-testid="save-png"
          disabled={saving}
          onClick={handleSavePng}
        >
          {saving ? '書き出し中…' : '画像保存 (PNG)'}
        </button>
        <button
          type="button"
          className="btn-save-png"
          disabled={saving}
          onClick={handleSharePng}
        >
          画像でシェア
        </button>
      </div>
    </article>
  );
}
