import { lazy, Suspense, useRef, type CSSProperties } from 'react';
import { getFontStack, type LetterState, type StampInstance } from '../../core/letter';

const PlacedStampsLayer = lazy(() => import('./PlacedStampsLayer'));
const LetterCanvasActions = lazy(() => import('./LetterCanvasActions'));

interface LetterCanvasProps {
  state: LetterState;
  readOnly?: boolean;
  hydrated?: boolean;
  selectedStampId: string | null;
  onSelectStamp?: (id: string | null) => void;
  onUpdateStamps?: (updater: (prev: readonly StampInstance[]) => StampInstance[]) => void;
  onPreviewEnvelope?: () => void;
}

const RATIO_CLASS_MAP: Record<string, string> = {
  '1:1': 'letter-card--square',
  '9:16': 'letter-card--story aspect-9-16',
  '3:4': 'letter-card--portrait',
};

function buildCardClass(style: LetterState['style']): string {
  return [
    'letter-card',
    `letter-card--${style.shape}`,
    RATIO_CLASS_MAP[style.aspectRatio] ?? 'letter-card--portrait',
    style.writingMode === 'vertical' ? 'letter-card--vertical' : '',
    style.frameDecor !== 'none' ? `letter-card--decor-${style.frameDecor}` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

export function LetterCanvas({
  state, readOnly = false, hydrated = false, selectedStampId, onSelectStamp, onUpdateStamps, onPreviewEnvelope,
}: LetterCanvasProps) {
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

  const sealText = (state.stamp || '感謝').slice(0, 2);
  const actionsPh = <div className="letter-card__actions letter-card__actions--placeholder" />;

  return (
    <article
      ref={cardRef}
      className={buildCardClass(style)}
      style={cardStyle}
      data-testid="letter-preview"
      data-bg-color={style.bgColor.toUpperCase()}
      data-writing-mode={style.writingMode}
      data-envelope-ritual={style.envelopeRitual}
    >
      {style.shape === 'ribbon' && <div className="letter-card__ribbon" aria-hidden="true" />}
      <div className="letter-card__content">
        <header className="letter-card__header">
          <p className="letter-card__to">{state.toName || '大切なあなたへ'}</p>
          <h2 className="letter-card__title">{state.title || 'ありがとうの手紙'}</h2>
        </header>
        <div className="letter-card__body" data-testid="letter-body">{state.body || 'ここに感謝の言葉が入ります。'}</div>
        {state.psText && <p className="letter-card__ps" data-testid="letter-ps">{state.psText}</p>}
      </div>

      {state.stamps.length > 0 && (
        <Suspense fallback={null}>
          <PlacedStampsLayer
            stamps={state.stamps} readOnly={readOnly} selectedStampId={selectedStampId}
            cardRef={cardRef} onSelectStamp={onSelectStamp} onUpdateStamps={onUpdateStamps}
          />
        </Suspense>
      )}

      <footer className="letter-card__footer">
        <span className="letter-card__from">{state.fromName || '心をこめて'}</span>
        <span className="letter-card__stamp" aria-label={`印鑑 ${sealText}`}>{sealText}</span>
      </footer>

      {hydrated ? (
        <Suspense fallback={actionsPh}>
          <LetterCanvasActions state={state} readOnly={readOnly} onPreviewEnvelope={onPreviewEnvelope} />
        </Suspense>
      ) : (
        actionsPh
      )}
    </article>
  );
}
