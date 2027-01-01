import { useState } from 'react';
import type { EnvelopeColor } from '../../core/letter';
import { playEnvelopeOpenSound } from './envelopeAudio';

interface EnvelopeOverlayProps {
  toName: string;
  envelopeColor?: EnvelopeColor;
  muted: boolean;
  onToggleMute: () => void;
  onOpened: () => void;
}

export function EnvelopeOverlay({
  toName,
  envelopeColor = 'craft',
  muted,
  onToggleMute,
  onOpened,
}: EnvelopeOverlayProps) {
  const [opening, setOpening] = useState(false);

  function handleOpen(): void {
    if (opening) return;
    playEnvelopeOpenSound(muted);
    setOpening(true);
    setTimeout(onOpened, 520);
  }

  return (
    <div className="envelope-stage" data-testid="envelope-overlay">
      <button
        type="button"
        className="mute-fab"
        data-testid="mute-toggle"
        aria-pressed={muted}
        onClick={onToggleMute}
      >
        {muted ? '🔇 消音中' : '🔊 効果音ON'}
      </button>

      <div
        className={`envelope envelope--${envelopeColor} ${opening ? 'envelope--open' : ''}`}
      >
        <div className="envelope__back" />
        <div className="envelope__paper">
          <p className="envelope__paper-label">{toName || 'あなたへ'}</p>
        </div>
        <div className="envelope__pocket" />
        <div className="envelope__flap" />
      </div>

      <p className="envelope-stage__title">封筒が届きました</p>
      <p className="envelope-stage__sub">{toName || '大切なあなたへ'} 宛てのメッセージです</p>

      <button
        type="button"
        className="btn-open-envelope"
        data-testid="open-envelope"
        onClick={handleOpen}
      >
        タップして手紙を開く
      </button>
    </div>
  );
}
