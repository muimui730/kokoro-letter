import { useContext, useState } from 'react';
import { convertCasualToPolitePreview } from '../../core/proofreaderMorph';
import {
  LOW_PRESSURE_CHIPS,
  type HealingExpressionGroup,
  type PhraseSet,
} from '../../core/suggester';
import { EditorAssistContext } from './useEditorHistory';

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
  const assist = useContext(EditorAssistContext);
  const [showPolitePreview, setShowPolitePreview] = useState(false);

  const politePreview = assist ? convertCasualToPolitePreview(assist.body) : '';
  const hasPoliteDiff = Boolean(assist && politePreview !== assist.body);

  return (
    <div className="recipe-list">
      {assist && (
        <div className="recipe-group">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="btn-tone-convert"
              data-testid="polite-preview-toggle"
              onClick={() => setShowPolitePreview((prev) => !prev)}
            >
              {showPolitePreview ? '文末敬語プレビューを閉じる' : '文末敬語変換プレビュー'}
            </button>
            {showPolitePreview && hasPoliteDiff && (
              <button
                type="button"
                className="context-tip__btn"
                data-testid="polite-preview-apply"
                onClick={() => {
                  assist.onReplaceBody(politePreview);
                  setShowPolitePreview(false);
                }}
              >
                この敬語版を適用
              </button>
            )}
          </div>
          {showPolitePreview && (
            <p className="builder-preview" style={{ marginTop: 6 }}>
              {hasPoliteDiff
                ? politePreview
                : '現在の本文はすでに丁寧な文末か、変換候補がありません。'}
            </p>
          )}
        </div>
      )}

      <div className="recipe-group">
        <p className="recipe-group__title">
          控えめ・低圧表現チップ {assist?.lowPressure ? '（ON）' : ''}
        </p>
        <div className="phrase-box__chips">
          {LOW_PRESSURE_CHIPS.map((phrase) => (
            <button
              key={phrase}
              type="button"
              className="phrase-chip"
              data-testid="low-pressure-chip"
              onClick={() => onInsertPhrase(phrase, 'end')}
            >
              + {phrase}
            </button>
          ))}
        </div>
      </div>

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
