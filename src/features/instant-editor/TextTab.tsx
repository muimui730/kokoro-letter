import { getContrastRatio, isContrastReadable, suggestReadableTextColor } from '../../core/contrast';
import type { PaperStyle } from '../../core/letter';
import { FONT_FAMILIES } from '../../core/paperPresets';

interface TextTabProps {
  style: PaperStyle;
  onUpdateStyle: (patch: Partial<PaperStyle>) => void;
}

export function TextTab({ style, onUpdateStyle }: TextTabProps) {
  const ratio = getContrastRatio(style.bgColor, style.textColor);
  const readable = isContrastReadable(style.bgColor, style.textColor);

  return (
    <div className="sheet-group">
      <p className="sheet-label">書体（ローカル手書き＋システムフォント4種）</p>
      <div className="sheet-grid">
        {FONT_FAMILIES.map((font) => (
          <button
            key={font.id}
            type="button"
            data-testid={`font-${font.id}`}
            className={style.fontFamily === font.id ? 'opt-btn opt-btn--active' : 'opt-btn'}
            onClick={() => {
              if (font.id === 'handwriting') {
                void import('../preview/fontLoader').then((m) => m.loadHandwritingFont());
              }
              onUpdateStyle({ fontFamily: font.id });
            }}
          >
            {font.label}
          </button>
        ))}
      </div>

      <p className="sheet-label">書き方向・行間</p>
      <div className="sheet-grid">
        <button
          type="button"
          data-testid="writing-horizontal"
          className={style.writingMode === 'horizontal' ? 'opt-btn opt-btn--active' : 'opt-btn'}
          onClick={() => onUpdateStyle({ writingMode: 'horizontal' })}
        >
          横書き
        </button>
        <button
          type="button"
          data-testid="writing-vertical"
          className={style.writingMode === 'vertical' ? 'opt-btn opt-btn--active' : 'opt-btn'}
          onClick={() => onUpdateStyle({ writingMode: 'vertical' })}
        >
          縦書き（和風）
        </button>
        <button
          type="button"
          className={style.lineSpacing === 'normal' ? 'opt-btn opt-btn--active' : 'opt-btn'}
          onClick={() => onUpdateStyle({ lineSpacing: 'normal' })}
        >
          行間: 標準
        </button>
        <button
          type="button"
          className={style.lineSpacing === 'relaxed' ? 'opt-btn opt-btn--active' : 'opt-btn'}
          onClick={() => onUpdateStyle({ lineSpacing: 'relaxed' })}
        >
          行間: ゆったり
        </button>
      </div>

      <p className="sheet-label">
        文字色（コントラスト比 {ratio.toFixed(1)}:1 {!readable ? '⚠ 要補正' : '✓'}）
      </p>
      <div className="color-swatches">
        {['#231F20', '#5A3A31', '#1E3A5F', '#214E34', '#FFFFFF'].map((hex) => (
          <button
            key={hex}
            type="button"
            aria-label={`文字色 ${hex}`}
            className={style.textColor.toUpperCase() === hex ? 'color-dot color-dot--active' : 'color-dot'}
            style={{ backgroundColor: hex }}
            onClick={() => onUpdateStyle({ textColor: hex })}
          />
        ))}
        <label className="color-picker-btn">
          <span>文字色</span>
          <input
            type="color"
            value={style.textColor}
            onChange={(e) => onUpdateStyle({ textColor: e.target.value })}
          />
        </label>
        {!readable && (
          <button
            type="button"
            className="opt-btn opt-btn--active"
            onClick={() => onUpdateStyle({ textColor: suggestReadableTextColor(style.bgColor) })}
          >
            自動補正
          </button>
        )}
      </div>

      <div className="sheet-inline-row">
        <label className="sheet-range">
          <span>文字サイズ: {style.fontSize}px</span>
          <input
            type="range"
            min={14}
            max={28}
            value={style.fontSize}
            onChange={(e) => onUpdateStyle({ fontSize: Number(e.target.value) })}
          />
        </label>
        <div className="align-btns">
          <button
            type="button"
            className={style.textAlign === 'left' ? 'opt-btn opt-btn--active' : 'opt-btn'}
            onClick={() => onUpdateStyle({ textAlign: 'left' })}
          >
            左揃え
          </button>
          <button
            type="button"
            className={style.textAlign === 'center' ? 'opt-btn opt-btn--active' : 'opt-btn'}
            onClick={() => onUpdateStyle({ textAlign: 'center' })}
          >
            中央揃え
          </button>
        </div>
      </div>
    </div>
  );
}
