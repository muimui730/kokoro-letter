import type { HealingExpressionGroup, PhraseSet } from '../../core/suggester';

interface PhrasesTabProps {
  healingGroups: readonly HealingExpressionGroup[];
  suggestions: PhraseSet;
  onInsertPhrase: (phrase: string, position: 'start' | 'end') => void;
}

export function PhrasesTab({
  healingGroups,
  suggestions,
  onInsertPhrase,
}: PhrasesTabProps) {
  return (
    <div className="recipe-list">
      {healingGroups.map((group) => (
        <div key={group.id} className="recipe-group">
          <p className="recipe-group__title">{group.title}</p>
          <p className="recipe-group__hint">{group.hint}</p>
          <div className="phrase-box__chips">
            {group.phrases.map((phrase) => (
              <button
                key={phrase}
                type="button"
                className="phrase-chip"
                onClick={() =>
                  onInsertPhrase(phrase, group.id === 'seasonal' ? 'start' : 'end')
                }
              >
                + {phrase}
              </button>
            ))}
          </div>
        </div>
      ))}
      <div className="recipe-group">
        <p className="recipe-group__title">書き出し・労い・結びフレーズ</p>
        <div className="phrase-box__chips">
          {suggestions.openings.map((phrase) => (
            <button
              key={phrase}
              type="button"
              className="phrase-chip"
              onClick={() => onInsertPhrase(phrase, 'start')}
            >
              + {phrase}
            </button>
          ))}
          {[...suggestions.cares.slice(0, 1), ...suggestions.closings.slice(0, 2)].map((phrase) => (
            <button
              key={phrase}
              type="button"
              className="phrase-chip"
              onClick={() => onInsertPhrase(phrase, 'end')}
            >
              + {phrase}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
