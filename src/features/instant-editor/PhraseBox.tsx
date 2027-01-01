import { useEffect, useState } from 'react';
import { appendPhraseToBody, type EnvelopeRitual, type LetterState } from '../../core/letter';
import {
  analyzeLetterContext,
  convertBodyPoliteness,
  defaultPolitenessForRecipient,
  getPsSuggestions,
  getTitleSuggestions,
  POLITENESS_TIERS,
  type MicroSceneItem,
  type PolitenessTier,
} from '../../core/suggestEngine';
import { getContextHealingGroups, getPhraseSuggestions } from '../../core/suggester';
import { EpisodeBuilderTab } from './EpisodeBuilderTab';
import { MicroSceneTab } from './MicroSceneTab';

export interface LetterPresetPatch {
  title?: string;
  body?: string;
  psText?: string;
  stamp?: string;
  envelopeRitual?: EnvelopeRitual;
}

interface PhraseBoxProps {
  state: LetterState;
  canUndo: boolean;
  onInsertPhrase: (phrase: string, position: 'start' | 'end') => void;
  onApplyPreset: (patch: LetterPresetPatch) => void;
  onUndo: () => void;
}

type PhraseTab = 'phrases' | 'scenes' | 'builder' | 'titles' | 'ps';

export function PhraseBox({
  state,
  canUndo,
  onInsertPhrase,
  onApplyPreset,
  onUndo,
}: PhraseBoxProps) {
  const [phraseTab, setPhraseTab] = useState<PhraseTab>('phrases');
  const [tier, setTier] = useState<PolitenessTier>(() =>
    defaultPolitenessForRecipient(state.recipient)
  );

  useEffect(() => {
    setTier(defaultPolitenessForRecipient(state.recipient));
  }, [state.recipient]);

  const suggestions = getPhraseSuggestions(state.recipient, state.mood);
  const healingGroups = getContextHealingGroups(state.mood);
  const titles = getTitleSuggestions(state.recipient, state.mood, tier);
  const psList = getPsSuggestions(state.recipient, tier);
  const currentMonth = new Date().getMonth() + 1;
  const { status, tip } = analyzeLetterContext(state, tier, currentMonth);

  function handleApplyScene(scene: MicroSceneItem): void {
    onApplyPreset({
      title: scene.title,
      body: scene.body,
      psText: scene.psText,
      stamp: scene.stamp,
      envelopeRitual: scene.ritual,
    });
  }

  function handleConvertTone(): void {
    const converted = convertBodyPoliteness(state.body, tier);
    if (converted !== state.body) {
      onApplyPreset({ body: converted });
    }
  }

  return (
    <div className="phrase-box" aria-label="ことばアシスト">
      <div className="phrase-box__top">
        <span className="assist-title">ことばアシスト</span>
        <span className="assist-privacy">登録不要・外部AI送信なし</span>
        {canUndo && (
          <button
            type="button"
            className="btn-undo-suggest"
            data-testid="undo-suggest"
            onClick={onUndo}
          >
            直前に戻す
          </button>
        )}
      </div>

      <div className="politeness-row">
        <div className="politeness-pills" role="group" aria-label="敬語・文体トーン">
          {POLITENESS_TIERS.map((item) => (
            <button
              key={item.id}
              type="button"
              data-testid={`tier-${item.id}`}
              aria-pressed={tier === item.id}
              className={tier === item.id ? 'mini-pill mini-pill--active' : 'mini-pill'}
              onClick={() => setTier(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn-tone-convert"
          data-testid="convert-politeness"
          onClick={handleConvertTone}
        >
          文末を変換
        </button>
      </div>

      <div className="context-tip" role="status" data-testid="context-tip">
        <div className="context-tip__info">
          <span className="context-tip__badge">{tip.axisLabel}</span>
          <span className="context-tip__scores">
            温かさ{status.warmth ? '◎' : '○'} / 具体性{status.specificity ? '◎' : '○'} / 安心感{status.lowBurden ? '◎' : '○'}
          </span>
        </div>
        <button
          type="button"
          className="context-tip__btn"
          data-testid="apply-context-tip"
          onClick={() =>
            onApplyPreset({ body: appendPhraseToBody(state.body, tip.phrase, tip.position) })
          }
        >
          + {tip.actionLabel}
        </button>
      </div>

      <div className="phrase-box__tabs" role="tablist" aria-label="サジェスト機能切替">
        {([
          ['phrases', '心に響く一言'],
          ['scenes', 'シーン16選'],
          ['builder', '3つの質問で作る'],
          ['titles', 'タイトル'],
          ['ps', '追伸 P.S.'],
        ] as const).map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={phraseTab === tab}
            data-testid={`phrase-tab-${tab}`}
            className={phraseTab === tab ? 'phrase-tab phrase-tab--active' : 'phrase-tab'}
            onClick={() => setPhraseTab(tab)}
          >
            {label}
          </button>
        ))}
      </div>

      {phraseTab === 'phrases' && (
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
      )}

      {phraseTab === 'scenes' && <MicroSceneTab onApplyScene={handleApplyScene} />}

      {phraseTab === 'builder' && (
        <EpisodeBuilderTab
          tier={tier}
          onInsertParagraph={(paragraph) =>
            onApplyPreset({ body: appendPhraseToBody(state.body, paragraph, 'end') })
          }
        />
      )}

      {phraseTab === 'titles' && (
        <div className="phrase-box__chips">
          {titles.map((title) => (
            <button
              key={title}
              type="button"
              className="phrase-chip"
              onClick={() => onApplyPreset({ title })}
            >
              タイトルに設定: {title}
            </button>
          ))}
        </div>
      )}

      {phraseTab === 'ps' && (
        <div className="phrase-box__chips">
          {psList.map((ps) => (
            <button
              key={ps}
              type="button"
              className="phrase-chip"
              onClick={() => onApplyPreset({ psText: ps })}
            >
              追伸に設定: {ps}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default PhraseBox;
