import { useEffect, useRef, useState } from 'react';
import type { PaperStyle, StampInstance } from '../../core/letter';
import type { StampId } from '../../core/stamps';
import { PaperTab } from './PaperTab';
import { StampsTab } from './StampsTab';
import { TextTab } from './TextTab';

interface CustomizeSheetProps {
  style: PaperStyle;
  stamps: readonly StampInstance[];
  selectedStampId: string | null;
  onUpdateStyle: (patch: Partial<PaperStyle>) => void;
  onAddStamp: (stampId: StampId) => void;
  onSelectStamp: (id: string | null) => void;
  onScaleStamp: (id: string, delta: number) => void;
  onRotateStamp: (id: string, delta: number) => void;
  onRemoveStamp: (id: string) => void;
  onClose: () => void;
}

function isOutsideRect(e: React.PointerEvent<HTMLDialogElement>, el: HTMLDialogElement): boolean {
  const r = el.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
}

export function CustomizeSheet({
  style,
  stamps,
  selectedStampId,
  onUpdateStyle,
  onAddStamp,
  onSelectStamp,
  onScaleStamp,
  onRotateStamp,
  onRemoveStamp,
  onClose,
}: CustomizeSheetProps) {
  const [tab, setTab] = useState<'paper' | 'text' | 'stamps'>('paper');
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const el = dialogRef.current;
    if (el && !el.open) {
      el.showModal();
    }
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="bottom-sheet-dialog"
      aria-label="デザイン・スタンプ設定"
      data-testid="customize-sheet"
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
      <div className="bottom-sheet">
        <div className="bottom-sheet__handle" aria-hidden="true" />
        <header className="bottom-sheet__header">
          <div className="sheet-tabs" role="tablist">
            {(['paper', 'text', 'stamps'] as const).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                data-testid={`sheet-tab-${key}`}
                className={tab === key ? 'sheet-tab sheet-tab--active' : 'sheet-tab'}
                onClick={() => setTab(key)}
              >
                {key === 'paper' ? '便箋' : key === 'text' ? '文字' : 'スタンプ'}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="sheet-close"
            data-testid="close-customize"
            onClick={onClose}
          >
            完了
          </button>
        </header>

        <div className="bottom-sheet__body">
          {tab === 'paper' && <PaperTab style={style} onUpdateStyle={onUpdateStyle} />}
          {tab === 'text' && <TextTab style={style} onUpdateStyle={onUpdateStyle} />}
          {tab === 'stamps' && (
            <StampsTab
              stamps={stamps}
              selectedStampId={selectedStampId}
              onAddStamp={onAddStamp}
              onSelectStamp={onSelectStamp}
              onScaleStamp={onScaleStamp}
              onRotateStamp={onRotateStamp}
              onRemoveStamp={onRemoveStamp}
            />
          )}
        </div>
      </div>
    </dialog>
  );
}

export default CustomizeSheet;
