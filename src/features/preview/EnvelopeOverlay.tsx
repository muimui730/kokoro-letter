import { useRef, useState } from 'react';
import type { EnvelopeColor, EnvelopeRitual } from '../../core/letter';
import { playEnvelopeOpenSound, playScratchTickSound } from './envelopeAudio';

interface EnvelopeOverlayProps {
  toName: string;
  envelopeColor?: EnvelopeColor;
  ritual?: EnvelopeRitual;
  sealMark?: string;
  muted: boolean;
  onToggleMute: () => void;
  onOpened: () => void;
}

const RITUAL_TITLES: Record<EnvelopeRitual, string> = {
  seal: '封筒が届きました',
  mizuhiki: '水引の贈りものが届きました',
  hanabira: '花ひらく便りが届きました',
  starlight: '星あかりの便りが届きました',
  scratch: '銀はがしの便りが届きました',
  omikuji: 'おみくじ付きの便りが届きました',
};

const OMIKUJI_LIST = [
  { rank: '大吉', note: 'やさしい言葉が心にとどく吉日です' },
  { rank: '中吉', note: 'ほっとひと息つける温かな時間になりそう' },
  { rank: '吉', note: '小さなありがとうが大きな笑顔に広がります' },
  { rank: '小吉', note: 'いつもの毎日が少しだけ明るくなる予感' },
] as const;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function triggerOpenVibrate(): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate?.(15);
  }
}

function resolveButtonLabel(ritual: EnvelopeRitual, scratchCount: number): string {
  if (ritual === 'mizuhiki') return '水引をほどいて開く';
  if (ritual === 'omikuji') return 'おみくじを引いて手紙を開く';
  if (ritual !== 'scratch') return 'タップして手紙を開く';
  return scratchCount > 0 ? `あと ${Math.max(0, 3 - scratchCount)} 回こすって開く` : 'スクラッチを削って開く';
}

interface EnvelopeRitualLayerProps {
  ritual: EnvelopeRitual;
  scratchCount: number;
  omikuji: (typeof OMIKUJI_LIST)[number] | null;
  onScratchStep: () => void;
}

function EnvelopeRitualLayer({ ritual, scratchCount, omikuji, onScratchStep }: EnvelopeRitualLayerProps) {
  if (ritual === 'mizuhiki') return <div className="envelope__mizuhiki" aria-hidden="true" />;
  if (ritual === 'hanabira') return <div className="envelope__petals" aria-hidden="true" />;
  if (ritual === 'starlight') return <div className="envelope__stars" aria-hidden="true" />;
  if (ritual === 'scratch') {
    return (
      <button
        type="button"
        className={`envelope__scratch envelope__scratch--step-${Math.min(3, scratchCount)}`}
        data-testid="scratch-pad"
        aria-label="銀箔をこすって開封する"
        onClick={onScratchStep}
        onPointerMove={(e) => {
          if (e.buttons > 0 || e.pointerType === 'touch') onScratchStep();
        }}
      >
        <span>{scratchCount >= 3 ? '開封！' : `こすって削る (${scratchCount}/3)`}</span>
      </button>
    );
  }
  if (ritual !== 'omikuji') return null;
  return (
    <div className={`envelope__omikuji ${omikuji ? 'envelope__omikuji--drawn' : ''}`} data-testid="omikuji-result" aria-live="polite">
      {omikuji ? (<><strong>{omikuji.rank}</strong><span>{omikuji.note}</span></>) : <span>🎋 おみくじ付き</span>}
    </div>
  );
}

export function EnvelopeOverlay({
  toName,
  envelopeColor = 'craft',
  ritual = 'seal',
  sealMark,
  muted,
  onToggleMute,
  onOpened,
}: EnvelopeOverlayProps) {
  const [opening, setOpening] = useState(false);
  const [scratchCount, setScratchCount] = useState(0);
  const [omikuji, setOmikuji] = useState<(typeof OMIKUJI_LIST)[number] | null>(null);
  const lastScratchRef = useRef(0);

  const sealText = (sealMark?.trim() || '封').slice(0, 2);

  function handleOpen(): void {
    if (opening) return;
    triggerOpenVibrate();
    playEnvelopeOpenSound(muted);

    if (ritual === 'omikuji' && !omikuji) {
      setOmikuji(OMIKUJI_LIST[Math.floor(Math.random() * OMIKUJI_LIST.length)]);
    }

    setOpening(true);
    if (prefersReducedMotion()) {
      onOpened();
      return;
    }
    setTimeout(onOpened, ritual === 'omikuji' ? 880 : 540);
  }

  function handleScratchStep(): void {
    if (opening) return;
    const now = Date.now();
    if (now - lastScratchRef.current < 160) return;
    lastScratchRef.current = now;
    playScratchTickSound(muted);
    const next = scratchCount + 1;
    setScratchCount(next);
    if (next >= 3) handleOpen();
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
        <div className="envelope__flap">
          <span className="envelope__seal" data-testid="envelope-seal-mark" aria-hidden="true">
            {sealText}
          </span>
        </div>
        <EnvelopeRitualLayer
          ritual={ritual}
          scratchCount={scratchCount}
          omikuji={omikuji}
          onScratchStep={handleScratchStep}
        />
      </div>

      <p className="envelope-stage__title">{RITUAL_TITLES[ritual]}</p>
      <p className="envelope-stage__sub">{toName || '大切なあなたへ'} 宛てのメッセージです</p>

      <button
        type="button"
        className="btn-open-envelope"
        data-testid="open-envelope"
        onClick={handleOpen}
      >
        {resolveButtonLabel(ritual, scratchCount)}
      </button>
      <p className="envelope-stage__silent-note">
        電車内でも安心：右上からいつでも消音にできます
      </p>
    </div>
  );
}

export default EnvelopeOverlay;
