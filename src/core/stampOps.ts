import type { StampInstance } from './letter';
import type { StampId } from './stamps';

export function appendStamp(prev: readonly StampInstance[], stampId: StampId): {
  stamps: StampInstance[];
  selectedId: string;
} {
  const count = prev.length;
  const id = `s-${Date.now()}-${count}`;
  const offset = (count % 4) * 0.08;
  const next: StampInstance = {
    id,
    stampId,
    x: Math.min(0.86, 0.72 - offset),
    y: Math.min(0.82, 0.24 + offset),
    scale: 1,
    rotate: 0,
  };
  return { stamps: [...prev.slice(0, 11), next], selectedId: id };
}

export function toNormalizedCoords(
  clientX: number,
  clientY: number,
  rect: DOMRect
): { x: number; y: number } | null {
  if (rect.width <= 0 || rect.height <= 0) return null;
  return {
    x: Math.min(0.94, Math.max(0.06, (clientX - rect.left) / rect.width)),
    y: Math.min(0.94, Math.max(0.06, (clientY - rect.top) / rect.height)),
  };
}

export function moveStampById(
  prev: readonly StampInstance[],
  id: string,
  x: number,
  y: number
): StampInstance[] {
  return prev.map((s) => (s.id === id ? { ...s, x, y } : s));
}

export function scaleStampById(
  prev: readonly StampInstance[],
  id: string,
  delta: number
): StampInstance[] {
  return prev.map((s) =>
    s.id === id
      ? { ...s, scale: Math.min(2, Math.max(0.5, Number((s.scale + delta).toFixed(2)))) }
      : s
  );
}

export function rotateStampById(
  prev: readonly StampInstance[],
  id: string,
  delta: number
): StampInstance[] {
  return prev.map((s) =>
    s.id === id
      ? { ...s, rotate: Math.min(45, Math.max(-45, (s.rotate ?? 0) + delta)) }
      : s
  );
}

export function removeStampById(prev: readonly StampInstance[], id: string): StampInstance[] {
  return prev.filter((s) => s.id !== id);
}

export function moveStampLayer(
  stamps: readonly StampInstance[],
  id: string,
  direction: 'forward' | 'backward'
): StampInstance[] {
  const index = stamps.findIndex((s) => s.id === id);
  if (index === -1) return [...stamps];
  const target = direction === 'forward' ? index + 1 : index - 1;
  if (target < 0 || target >= stamps.length) return [...stamps];
  const next = [...stamps];
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item);
  return next;
}
