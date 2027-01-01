import type { StampInstance } from '../../core/letter';
import { getStampDef } from '../../core/stamps';

interface PlacedStampsLayerProps {
  stamps: readonly StampInstance[];
  readOnly: boolean;
  selectedStampId: string | null;
  onSelectStamp?: (id: string | null) => void;
  onStartDrag: (id: string) => void;
  onScaleStamp?: (id: string, delta: number) => void;
  onRotateStamp?: (id: string, delta: number) => void;
  onRemoveStamp?: (id: string) => void;
}

export function PlacedStampsLayer({
  stamps,
  readOnly,
  selectedStampId,
  onSelectStamp,
  onStartDrag,
  onScaleStamp,
  onRotateStamp,
  onRemoveStamp,
}: PlacedStampsLayerProps) {
  return (
    <>
      {stamps.map((inst) => {
        const def = getStampDef(inst.stampId);
        const isSelected = !readOnly && selectedStampId === inst.id;
        return (
          <div
            key={inst.id}
            className={isSelected ? 'placed-stamp placed-stamp--selected' : 'placed-stamp'}
            data-testid={`placed-stamp-${inst.stampId}`}
            style={{
              left: `${inst.x * 100}%`,
              top: `${inst.y * 100}%`,
              transform: `translate(-50%, -50%) scale(${inst.scale}) rotate(${inst.rotate ?? 0}deg)`,
            }}
            onPointerDown={(e) => {
              if (readOnly) return;
              e.stopPropagation();
              onSelectStamp?.(inst.id);
              onStartDrag(inst.id);
            }}
          >
            <svg viewBox="0 0 48 48" width="48" height="48" aria-label={def.label}>
              {def.paths.map((p, idx) => (
                <path
                  key={idx}
                  d={p.d}
                  fill={p.fill}
                  stroke={p.stroke}
                  strokeWidth={p.strokeWidth}
                />
              ))}
            </svg>
            {isSelected && (
              <div className="placed-stamp__mini" onPointerDown={(e) => e.stopPropagation()}>
                <button type="button" aria-label="縮小" onClick={() => onScaleStamp?.(inst.id, -0.15)}>
                  -
                </button>
                <button type="button" aria-label="拡大" onClick={() => onScaleStamp?.(inst.id, 0.15)}>
                  +
                </button>
                <button type="button" aria-label="回転" onClick={() => onRotateStamp?.(inst.id, 15)}>
                  ↻
                </button>
                <button
                  type="button"
                  aria-label="削除"
                  onClick={() => {
                    onRemoveStamp?.(inst.id);
                    onSelectStamp?.(null);
                  }}
                >
                  ×
                </button>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

export default PlacedStampsLayer;
