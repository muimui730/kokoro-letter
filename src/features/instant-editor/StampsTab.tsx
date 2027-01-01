import type { StampInstance } from '../../core/letter';
import { STAMPS, type StampId } from '../../core/stamps';

interface StampsTabProps {
  stamps: readonly StampInstance[];
  selectedStampId: string | null;
  onAddStamp: (stampId: StampId) => void;
  onSelectStamp: (id: string | null) => void;
  onScaleStamp: (id: string, delta: number) => void;
  onRotateStamp: (id: string, delta: number) => void;
  onRemoveStamp: (id: string) => void;
}

export function StampsTab({
  stamps,
  selectedStampId,
  onAddStamp,
  onSelectStamp,
  onScaleStamp,
  onRotateStamp,
  onRemoveStamp,
}: StampsTabProps) {
  const selectedStamp = stamps.find((s) => s.id === selectedStampId) ?? null;

  return (
    <div className="sheet-group">
      <p className="sheet-label">オリジナルSVGスタンプ24種（タップで追加・便箋上でドラッグ移動）</p>
      <div className="stamp-grid">
        {STAMPS.map((def) => (
          <button
            key={def.id}
            type="button"
            className="stamp-pick-btn"
            data-testid={`add-stamp-${def.id}`}
            onClick={() => onAddStamp(def.id)}
          >
            <svg viewBox="0 0 48 48" width="28" height="28" aria-hidden="true">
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
            <span>{def.label}</span>
          </button>
        ))}
      </div>

      {selectedStamp && (
        <div className="stamp-controls">
          <span>選択中:</span>
          <button type="button" className="opt-btn" onClick={() => onScaleStamp(selectedStamp.id, -0.15)}>
            縮小
          </button>
          <button type="button" className="opt-btn" onClick={() => onScaleStamp(selectedStamp.id, 0.15)}>
            拡大
          </button>
          <button type="button" className="opt-btn" onClick={() => onRotateStamp(selectedStamp.id, -15)}>
            ↺ 左回転
          </button>
          <button type="button" className="opt-btn" onClick={() => onRotateStamp(selectedStamp.id, 15)}>
            ↻ 右回転
          </button>
          <button
            type="button"
            className="opt-btn"
            onClick={() => {
              onRemoveStamp(selectedStamp.id);
              onSelectStamp(null);
            }}
          >
            削除
          </button>
        </div>
      )}
    </div>
  );
}
