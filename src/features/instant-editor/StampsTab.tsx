import type { StampInstance } from '../../core/letter';
import {
  appendStamp,
  removeStampById,
  rotateStampById,
  scaleStampById,
} from '../../core/stampOps';
import { STAMPS } from '../../core/stamps';

interface StampsTabProps {
  stamps: readonly StampInstance[];
  selectedStampId: string | null;
  onSelectStamp: (id: string | null) => void;
  onUpdateStamps: (updater: (prev: readonly StampInstance[]) => StampInstance[]) => void;
}

export function StampsTab({
  stamps,
  selectedStampId,
  onSelectStamp,
  onUpdateStamps,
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
            onClick={() =>
              onUpdateStamps((prev) => {
                const res = appendStamp(prev, def.id);
                onSelectStamp(res.selectedId);
                return res.stamps;
              })
            }
          >
            <svg viewBox="0 0 48 48" width="28" height="28" aria-hidden="true">
              {def.paths.map((p, idx) => (
                <path key={idx} d={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.strokeWidth} />
              ))}
            </svg>
            <span>{def.label}</span>
          </button>
        ))}
      </div>

      {selectedStamp && (
        <div className="stamp-controls">
          <span>選択中:</span>
          <button type="button" className="opt-btn" onClick={() => onUpdateStamps((p) => scaleStampById(p, selectedStamp.id, -0.15))}>縮小</button>
          <button type="button" className="opt-btn" onClick={() => onUpdateStamps((p) => scaleStampById(p, selectedStamp.id, 0.15))}>拡大</button>
          <button type="button" className="opt-btn" onClick={() => onUpdateStamps((p) => rotateStampById(p, selectedStamp.id, -15))}>↺ 左回転</button>
          <button type="button" className="opt-btn" onClick={() => onUpdateStamps((p) => rotateStampById(p, selectedStamp.id, 15))}>↻ 右回転</button>
          <button type="button" className="opt-btn" onClick={() => { onUpdateStamps((p) => removeStampById(p, selectedStamp.id)); onSelectStamp(null); }}>削除</button>
        </div>
      )}
    </div>
  );
}
