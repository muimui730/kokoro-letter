import { useState } from 'react';
import type { MoodId, RecipientId } from '../../core/letter';
import { getPhraseSuggestions, PSYCHOLOGY_RECIPES } from '../../core/suggester';

interface PhraseBoxProps {
  recipient: RecipientId;
  mood: MoodId;
  onInsertPhrase: (phrase: string, position: 'start' | 'end') => void;
}

type PhraseTab = 'openings' | 'cares' | 'closings' | 'psychology';

export function PhraseBox({ recipient, mood, onInsertPhrase }: PhraseBoxProps) {
  const [phraseTab, setPhraseTab] = useState<PhraseTab>('openings');
  const suggestions = getPhraseSuggestions(recipient, mood);

  return (
    <div className="phrase-box">
      <div className="phrase-box__tabs">
        {([
          ['openings', '書き出し'],
          ['cares', '労い'],
          ['closings', '結び'],
          ['psychology', '心理学・文法'],
        ] as const).map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            data-testid={`phrase-tab-${tab}`}
            className={phraseTab === tab ? 'phrase-tab phrase-tab--active' : 'phrase-tab'}
            onClick={() => setPhraseTab(tab)}
          >
            {label}
          </button>
        ))}
      </div>

      {phraseTab !== 'psychology' ? (
        <div className="phrase-box__chips">
          {suggestions[phraseTab].map((phrase) => (
            <button
              key={phrase}
              type="button"
              className="phrase-chip"
              onClick={() => onInsertPhrase(phrase, phraseTab === 'openings' ? 'start' : 'end')}
            >
              + {phrase}
            </button>
          ))}
        </div>
      ) : (
        <div className="recipe-list">
          {PSYCHOLOGY_RECIPES.map((group) => (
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
        </div>
      )}
    </div>
  );
}

export default PhraseBox;
