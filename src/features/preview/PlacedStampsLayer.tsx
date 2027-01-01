import { useEffect, useState, type RefObject } from 'react';
import type { StampInstance } from '../../core/letter';
import {
  moveStampById,
  removeStampById,
  rotateStampById,
  scaleStampById,
  toNormalizedCoords,
} from '../../core/stampOps';
import { getStampDef } from '../../core/stamps';

interface PlacedStampsLayerProps {
  stamps: readonly StampInstance[];
  readOnly: boolean;
  selectedStampId: string | null;
  cardRef: RefObject<HTMLElement | null>;
  onSelectStamp?: (id: string | null) => void;
  onUpdateStamps?: (updater: (prev: readonly StampInstance[]) => StampInstance[]) => void;
}

export function PlacedStampsLayer({
  stamps,
  readOnly,
  selectedStampId,
  cardRef,
  onSelectStamp,
  onUpdateStamps,
}: PlacedStampsLayerProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);

  useEffect(() => {
    if (readOnly || !draggingId || !onUpdateStamps) return;
    const onMove = (e: PointerEvent): void => {
      const rect = cardRef.current?.getBoundingClientRect();
      const coords = rect ? toNormalizedCoords(e.clientX, e.clientY, rect) : null;
      if (coords) onUpdateStamps((prev) => moveStampById(prev, draggingId, coords.x, coords.y));
    };
    const onUp = (): void => setDraggingId(null);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [readOnly, draggingId, cardRef, onUpdateStamps]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || readOnly || !selectedStampId || !onUpdateStamps) return;
    const onCardTap = (e: PointerEvent): void => {
      if ((e.target as HTMLElement).closest('.placed-stamp, .letter-card__actions')) return;
      const coords = toNormalizedCoords(e.clientX, e.clientY, el.getBoundingClientRect());
      if (coords) onUpdateStamps((prev) => moveStampById(prev, selectedStampId, coords.x, coords.y));
    };
    el.addEventListener('pointerdown', onCardTap);
    return () => el.removeEventListener('pointerdown', onCardTap);
  }, [readOnly, selectedStampId, cardRef, onUpdateStamps]);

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
              setDraggingId(inst.id);
            }}
          >
            <svg viewBox="0 0 48 48" width="48" height="48" aria-label={def.label}>
              {def.paths.map((p, idx) => (
                <path key={idx} d={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.strokeWidth} />
              ))}
            </svg>
            {isSelected && (
              <div className="placed-stamp__mini" onPointerDown={(e) => e.stopPropagation()}>
                <button type="button" aria-label="縮小" onClick={() => onUpdateStamps?.((p) => scaleStampById(p, inst.id, -0.15))}>-</button>
                <button type="button" aria-label="拡大" onClick={() => onUpdateStamps?.((p) => scaleStampById(p, inst.id, 0.15))}>+</button>
                <button type="button" aria-label="回転" onClick={() => onUpdateStamps?.((p) => rotateStampById(p, inst.id, 15))}>↻</button>
                <button type="button" aria-label="削除" onClick={() => { onUpdateStamps?.((p) => removeStampById(p, inst.id)); onSelectStamp?.(null); }}>×</button>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

export default PlacedStampsLayer;
