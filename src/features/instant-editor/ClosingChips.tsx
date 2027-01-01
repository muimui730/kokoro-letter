import type { RecipientId } from '../../core/letter';

const QUICK_CLOSING_CHIPS: Record<RecipientId, readonly string[]> = {
  partner: ['これからもずっと、隣で笑い合おうね。', 'お返しは気にせず、ゆっくり休んでね。'],
  friend: ['また近いうちにゆっくりごはん行こうね！', '返信は落ち着いたタイミングで大丈夫だよ！'],
  family: ['また近いうちに顔を見せてゆっくり話そうね。', 'これからも健康で笑顔の毎日になりますように。'],
  bestfriend: ['君ならきっと大丈夫！ずっと応援しているよ！', 'お返事はいらないよ！気持ちだけ受け取ってね。'],
  colleague: ['今後とも変わらぬご指導のほど、よろしくお願いいたします。', 'お忙しい折、どうぞご自愛ください。'],
};

interface ClosingChipsProps {
  recipient: RecipientId;
  onAppendClosing: (phrase: string) => void;
}

export function ClosingChips({ recipient, onAppendClosing }: ClosingChipsProps) {
  const closings = QUICK_CLOSING_CHIPS[recipient] ?? QUICK_CLOSING_CHIPS.partner;
  return (
    <div className="closing-strip__chips" aria-label="結びの一言を追記">
      <span className="closing-strip__label">結び追記:</span>
      {closings.map((phrase) => (
        <button
          key={phrase}
          type="button"
          className="closing-chip"
          onClick={() => onAppendClosing(phrase)}
        >
          + {phrase}
        </button>
      ))}
    </div>
  );
}

export default ClosingChips;
