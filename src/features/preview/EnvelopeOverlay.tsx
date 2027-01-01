import { useState } from 'react';
import type { EnvelopeColor, EnvelopeRitual } from '../../core/letter';
import { playEnvelopeOpenSound } from './envelopeAudio';

interface EnvelopeOverlayProps {
  toName: string;
  envelopeColor?: EnvelopeColor;
  ritual?: EnvelopeRitual;
  muted: boolean;
  onToggleMute: () => void;
  onOpened: () => void;
}

const RITUAL_TITLES: Record<EnvelopeRitual, string> = {
  seal: '封筒が届きました',
  mizuhiki: '水引の贈りものが届きました',
  hanabira: '花ひらく便りが届きました',
  starlight: '星あかりの便りが届きました',
};

export function EnvelopeOverlay({
  toName,
  envelopeColor = 'craft',
  ritual = 'seal',
  muted,
  onToggleMute,
  onOpened,
}: EnvelopeOverlayProps) {
  const [opening, setOpening] = useState(false);

  function handleOpen(): void {
    if (opening) return;
    playEnvelopeOpenSound(muted);
    setOpening(true);
    setTimeout(onOpened, 540);
  }

  return (
    <div
      className={`envelope-stage envelope-stage--${ritual}`}
      data-testid="envelope-overlay"
      data-envelope-ritual={ritual}
    >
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
        className={`envelope envelope--${envelopeColor} envelope--ritual-${ritual} ${opening ? 'envelope--open' : ''}`}
      >
        <div className="envelope__back" />
        <div className="envelope__paper">
          <p className="envelope__paper-label">{toName || 'あなたへ'}</p>
        </div>
        <div className="envelope__pocket" />
        <div className="envelope__flap" />
        {ritual === 'mizuhiki' && <div className="envelope__mizuhiki" aria-hidden="true" />}
        {ritual === 'hanabira' && <div className="envelope__petals" aria-hidden="true" />}
        {ritual === 'starlight' && <div className="envelope__stars" aria-hidden="true" />}
      </div>

      <p className="envelope-stage__title">{RITUAL_TITLES[ritual]}</p>
      <p className="envelope-stage__sub">{toName || '大切なあなたへ'} 宛てのメッセージです</p>

      <button
        type="button"
        className="btn-open-envelope"
        data-testid="open-envelope"
        onClick={handleOpen}
      >
        {ritual === 'mizuhiki' ? '水引をほどいて開く' : 'タップして手紙を開く'}
      </button>
      <p className="envelope-stage__silent-note">
        電車内でも安心：右上からいつでも消音にできます
      </p>
    </div>
  );
}
