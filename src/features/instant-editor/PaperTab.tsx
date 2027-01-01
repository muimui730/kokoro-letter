import { isContrastReadable, suggestReadableTextColor } from '../../core/contrast';
import type { PaperStyle } from '../../core/letter';
import {
  ENVELOPE_COLORS,
  ENVELOPE_RITUALS,
  FRAME_DECORS,
  PAPER_SHAPES,
  PASTEL_PRESETS,
} from '../../core/paperPresets';

interface PaperTabProps {
  style: PaperStyle;
  onUpdateStyle: (patch: Partial<PaperStyle>) => void;
}

export function PaperTab({ style, onUpdateStyle }: PaperTabProps) {
  return (
    <div className="sheet-group">
      <p className="sheet-label">便箋スタイル（8種）</p>
      <div className="sheet-grid">
        {PAPER_SHAPES.map((item) => (
          <button
            key={item.id}
            type="button"
            data-testid={`shape-${item.id}`}
            className={style.shape === item.id ? 'opt-btn opt-btn--active' : 'opt-btn'}
            onClick={() => onUpdateStyle({ shape: item.id })}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="sheet-label">コーナー飾り・縁装飾</p>
      <div className="sheet-grid">
        {FRAME_DECORS.map((item) => (
          <button
            key={item.id}
            type="button"
            data-testid={`decor-${item.id}`}
            className={style.frameDecor === item.id ? 'opt-btn opt-btn--active' : 'opt-btn'}
            onClick={() => onUpdateStyle({ frameDecor: item.id })}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="sheet-label">背景カラー（14色＋自由選択）</p>
      <div className="color-swatches">
        {PASTEL_PRESETS.map((hex) => (
          <button
            key={hex}
            type="button"
            aria-label={`背景色 ${hex}`}
            data-testid={`bg-swatch-${hex.slice(1)}`}
            className={style.bgColor.toUpperCase() === hex ? 'color-dot color-dot--active' : 'color-dot'}
            style={{ backgroundColor: hex }}
            onClick={() => {
              const nextText = isContrastReadable(hex, style.textColor)
                ? style.textColor
                : suggestReadableTextColor(hex);
              onUpdateStyle({ bgColor: hex, textColor: nextText });
            }}
          />
        ))}
        <label className="color-picker-btn">
          <span>自由色</span>
          <input
            type="color"
            value={style.bgColor}
            onChange={(e) => onUpdateStyle({ bgColor: e.target.value })}
          />
        </label>
      </div>

      <p className="sheet-label">開封演出（4種・日本の贈りもの演出）</p>
      <div className="sheet-grid">
        {ENVELOPE_RITUALS.map((ritual) => (
          <button
            key={ritual.id}
            type="button"
            data-testid={`ritual-${ritual.id}`}
            title={ritual.desc}
            className={style.envelopeRitual === ritual.id ? 'opt-btn opt-btn--active' : 'opt-btn'}
            onClick={() => onUpdateStyle({ envelopeRitual: ritual.id })}
          >
            {ritual.label}
          </button>
        ))}
      </div>

      <p className="sheet-label">封筒の色（開封演出）</p>
      <div className="sheet-grid">
        {ENVELOPE_COLORS.map((env) => (
          <button
            key={env.id}
            type="button"
            data-testid={`env-${env.id}`}
            className={style.envelopeColor === env.id ? 'opt-btn opt-btn--active' : 'opt-btn'}
            onClick={() => onUpdateStyle({ envelopeColor: env.id })}
          >
            <span className="env-dot" style={{ backgroundColor: env.hex }} aria-hidden="true" />
            {env.label}
          </button>
        ))}
      </div>

      <p className="sheet-label">サイズ比率</p>
      <div className="sheet-grid">
        {(['3:4', '1:1'] as const).map((ratioVal) => (
          <button
            key={ratioVal}
            type="button"
            data-testid={`ratio-${ratioVal === '3:4' ? 'portrait' : 'square'}`}
            className={style.aspectRatio === ratioVal ? 'opt-btn opt-btn--active' : 'opt-btn'}
            onClick={() => onUpdateStyle({ aspectRatio: ratioVal })}
          >
            {ratioVal === '3:4' ? '縦長 3:4' : '正方形 1:1'}
          </button>
        ))}
      </div>
    </div>
  );
}
