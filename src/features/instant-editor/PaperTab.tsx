import { isContrastReadable, suggestReadableTextColor } from '../../core/contrast';
import type { AspectRatio, EnvelopeRitual, PaperStyle } from '../../core/letter';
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

const EXTRA_RITUALS: readonly { id: EnvelopeRitual; label: string; desc: string }[] = [
  { id: 'scratch', label: 'スクラッチ箔', desc: '銀箔を削って開封する演出' },
  { id: 'omikuji', label: 'おみくじ開封', desc: 'おみくじを引きながら開く演出' },
];

const SEAL_PRESETS = ['封', '寿', '♡'] as const;

const ASPECT_OPTIONS: readonly { id: AspectRatio; testId: string; label: string }[] = [
  { id: '3:4', testId: 'ratio-portrait', label: '縦長 3:4' },
  { id: '1:1', testId: 'ratio-square', label: '正方形 1:1' },
  { id: '9:16', testId: 'ratio-story', label: 'ストーリーズ 9:16' },
];

export function PaperTab({ style, onUpdateStyle }: PaperTabProps) {
  const rituals = [
    ...ENVELOPE_RITUALS,
    ...EXTRA_RITUALS.filter((ex) => !ENVELOPE_RITUALS.some((r) => r.id === ex.id)),
  ];

  function handleBgChange(nextBg: string): void {
    const nextText = isContrastReadable(nextBg, style.textColor)
      ? style.textColor
      : suggestReadableTextColor(nextBg);
    onUpdateStyle({ bgColor: nextBg, textColor: nextText });
  }

  return (
    <div className="sheet-group">
      <p className="sheet-label">便箋スタイル（{PAPER_SHAPES.length}種）</p>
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
            onClick={() => handleBgChange(hex)}
          />
        ))}
        <label className="color-picker-btn">
          <span>自由色</span>
          <input
            type="color"
            data-testid="bg-color-picker"
            value={style.bgColor}
            onChange={(e) => handleBgChange(e.target.value)}
          />
        </label>
      </div>

      <p className="sheet-label">開封演出（{rituals.length}種・日本の贈りもの演出）</p>
      <div className="sheet-grid">
        {rituals.map((ritual) => (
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

      <p className="sheet-label">封蝋・印鑑の刻印（1〜2文字）</p>
      <div className="sheet-grid">
        {SEAL_PRESETS.map((mark) => {
          const active = (style.sealMark || '封') === mark;
          return (
            <button
              key={mark}
              type="button"
              data-testid={`seal-preset-${mark}`}
              className={active ? 'opt-btn opt-btn--active' : 'opt-btn'}
              onClick={() => onUpdateStyle({ sealMark: mark })}
            >
              {mark}
            </button>
          );
        })}
        <input
          type="text"
          maxLength={2}
          className="seal-mark-input"
          data-testid="seal-mark-input"
          aria-label="封蝋カスタム刻印（1〜2文字）"
          placeholder="自由1-2文字"
          value={style.sealMark ?? ''}
          onChange={(e) => onUpdateStyle({ sealMark: e.target.value.slice(0, 2) })}
        />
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
        {ASPECT_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            data-testid={opt.testId}
            className={style.aspectRatio === opt.id ? 'opt-btn opt-btn--active' : 'opt-btn'}
            onClick={() => onUpdateStyle({ aspectRatio: opt.id })}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
