import type { StampInstance } from '../../core/letter';
import {
  appendStamp,
  moveStampLayer,
  removeStampById,
  rotateStampById,
  scaleStampById,
} from '../../core/stampOps';
import { STAMPS, type StampId } from '../../core/stamps';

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
  const noReturnStamp = STAMPS.find((s) => (s.id as string) === 'no_return_ticket');

  function handleAddStamp(stampId: StampId): void {
    onUpdateStamps((prev) => {
      const res = appendStamp(prev, stampId);
      onSelectStamp(res.selectedId);
      return res.stamps;
    });
  }

  return (
    <div className="sheet-group">
      {noReturnStamp && (
        <div className="stamp-featured">
          <button
            type="button"
            className="opt-btn opt-btn--active stamp-featured__btn"
            data-testid="quick-add-no-return-ticket"
            onClick={() => handleAddStamp(noReturnStamp.id)}
          >
            <svg viewBox="0 0 48 48" width="24" height="24" aria-hidden="true">
              {noReturnStamp.paths.map((p, idx) => (
                <path key={idx} d={p.d} fill={p.fill ?? 'none'} stroke={p.stroke} strokeWidth={p.strokeWidth} />
              ))}
            </svg>
            <span>おすすめ: 「お返しおやすみ券」を貼る（返信の負担を減らす気遣い）</span>
          </button>
        </div>
      )}

      <p className="sheet-label">オリジナルSVGスタンプ（{STAMPS.length}種・タップで追加／便箋上でドラッグ移動）</p>
      <div className="stamp-grid">
        {STAMPS.map((def) => (
          <button
            key={def.id}
            type="button"
            className="stamp-pick-btn"
            data-testid={`add-stamp-${def.id}`}
            onClick={() => handleAddStamp(def.id)}
          >
            <svg viewBox="0 0 48 48" width="28" height="28" aria-hidden="true">
              {def.paths.map((p, idx) => (
                <path key={idx} d={p.d} fill={p.fill ?? 'none'} stroke={p.stroke} strokeWidth={p.strokeWidth} />
              ))}
            </svg>
            <span>{def.label}</span>
          </button>
        ))}
      </div>

      {selectedStamp && (
        <div className="stamp-controls-wrap">
          <div className="stamp-controls">
            <span>選択中:</span>
            <button type="button" className="opt-btn" onClick={() => onUpdateStamps((p) => scaleStampById(p, selectedStamp.id, -0.15))}>縮小</button>
            <button type="button" className="opt-btn" onClick={() => onUpdateStamps((p) => scaleStampById(p, selectedStamp.id, 0.15))}>拡大</button>
            <button type="button" className="opt-btn" onClick={() => onUpdateStamps((p) => rotateStampById(p, selectedStamp.id, -15))}>↺ 左回転</button>
            <button type="button" className="opt-btn" onClick={() => onUpdateStamps((p) => rotateStampById(p, selectedStamp.id, 15))}>↻ 右回転</button>
            <button
              type="button"
              className="opt-btn"
              data-testid="stamp-layer-forward"
              onClick={() => onUpdateStamps((p) => moveStampLayer(p, selectedStamp.id, 'forward'))}
            >
              前面へ
            </button>
            <button
              type="button"
              className="opt-btn"
              data-testid="stamp-layer-backward"
              onClick={() => onUpdateStamps((p) => moveStampLayer(p, selectedStamp.id, 'backward'))}
            >
              背面へ
            </button>
            <button
              type="button"
              className="opt-btn"
              onClick={() => {
                onUpdateStamps((p) => removeStampById(p, selectedStamp.id));
                onSelectStamp(null);
              }}
            >
              削除
            </button>
          </div>
          <p className="stamp-kbd-hint">
            キーボード操作: 便箋上のスタンプにフォーカスして矢印キーで移動（Shift併用で大きく移動）・Deleteで削除できます
          </p>
        </div>
      )}
    </div>
  );
}
