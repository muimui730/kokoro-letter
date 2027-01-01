import { useEffect, useState } from 'react';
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <section
        className="bottom-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="デザイン・スタンプ設定"
        data-testid="customize-sheet"
        onClick={(e) => e.stopPropagation()}
      >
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
      </section>
    </div>
  );
}

export default CustomizeSheet;
