import { MOODS, RECIPIENTS, type MoodId, type RecipientId } from '../../core/letter';

const QUICK_CLOSING_CHIPS: Record<RecipientId, readonly string[]> = {
  partner: ['これからもずっと、隣で笑い合おうね。', 'お返しは気にせず、ゆっくり休んでね。'],
  friend: ['また近いうちにゆっくりごはん行こうね！', '返信は落ち着いたタイミングで大丈夫だよ！'],
  family: ['また近いうちに顔を見せてゆっくり話そうね。', 'これからも健康で笑顔の毎日になりますように。'],
  bestfriend: ['君ならきっと大丈夫！ずっと応援しているよ！', 'お返事はいらないよ！気持ちだけ受け取ってね。'],
  colleague: ['今後とも変わらぬご指導のほど、よろしくお願いいたします。', 'お忙しい折、どうぞご自愛ください。'],
};

interface QuickControlsProps {
  recipient: RecipientId;
  mood: MoodId;
  onSelectRecipient: (recipient: RecipientId) => void;
  onSelectMood: (mood: MoodId) => void;
  onAppendClosing: (phrase: string) => void;
  onPickRandom: () => void;
  onOpenCustomize: () => void;
}

export function QuickControls({
  recipient,
  mood,
  onSelectRecipient,
  onSelectMood,
  onAppendClosing,
  onPickRandom,
  onOpenCustomize,
}: QuickControlsProps) {
  const closings = QUICK_CLOSING_CHIPS[recipient] ?? QUICK_CLOSING_CHIPS.partner;

  return (
    <div className="quick-controls">
      <div className="control-row">
        <div className="recipient-pills" role="tablist" aria-label="贈る相手を選ぶ">
          {RECIPIENTS.map((item) => {
            const selected = item.id === recipient;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                data-testid={`recipient-${item.id}`}
                className={selected ? 'pill pill--active' : 'pill'}
                onClick={() => onSelectRecipient(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="mood-pills" role="group" aria-label="手紙の気分を選ぶ">
          {MOODS.map((item) => {
            const selected = item.id === mood;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                data-testid={`mood-${item.id}`}
                className={selected ? 'mood-pill mood-pill--active' : 'mood-pill'}
                onClick={() => onSelectMood(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="closing-strip">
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

        <div className="closing-strip__actions">
          <button
            type="button"
            className="btn-random"
            data-testid="random-template"
            onClick={onPickRandom}
          >
            おまかせ
          </button>
          <button
            type="button"
            className="btn-customize"
            data-testid="open-customize"
            onClick={onOpenCustomize}
          >
            デザイン・スタンプ
          </button>
        </div>
      </div>
    </div>
  );
}
