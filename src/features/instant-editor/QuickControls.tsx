import { lazy, Suspense } from 'react';
import { MOODS, RECIPIENTS, type MoodId, type RecipientId } from '../../core/letter';

const ClosingChips = lazy(() => import('./ClosingChips'));

interface QuickControlsProps {
  recipient: RecipientId;
  mood: MoodId;
  hydrated: boolean;
  onSelectRecipient: (recipient: RecipientId) => void;
  onSelectMood: (mood: MoodId) => void;
  onAppendClosing: (phrase: string) => void;
  onPickRandom: () => void;
  onOpenCustomize: () => void;
}

export function QuickControls({
  recipient,
  mood,
  hydrated,
  onSelectRecipient,
  onSelectMood,
  onAppendClosing,
  onPickRandom,
  onOpenCustomize,
}: QuickControlsProps) {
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
        {hydrated ? (
          <Suspense fallback={<div className="closing-strip__chips" aria-hidden="true" />}>
            <ClosingChips recipient={recipient} onAppendClosing={onAppendClosing} />
          </Suspense>
        ) : (
          <div className="closing-strip__chips" aria-hidden="true" />
        )}

        <div className="closing-strip__actions">
          <button type="button" className="btn-random" data-testid="random-template" onClick={onPickRandom}>
            おまかせ
          </button>
          <button type="button" className="btn-customize" data-testid="open-customize" onClick={onOpenCustomize}>
            デザイン・スタンプ
          </button>
        </div>
      </div>
    </div>
  );
}
