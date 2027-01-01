import { useEffect, useState } from 'react';
import { appendPhraseToBody, type LetterState } from '../../core/letter';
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
import { ContextTipBar } from './ContextTipBar';
import { EpisodeBuilderTab } from './EpisodeBuilderTab';
import { MicroSceneTab } from './MicroSceneTab';
import { PhrasesTab } from './PhrasesTab';
import type { LetterPresetPatch } from './EditorPanel';

interface PhraseBoxProps {
  state: LetterState;
  canUndo: boolean;
  issueCount?: number;
  onInsertPhrase: (phrase: string, position: 'start' | 'end') => void;
  onApplyPreset: (patch: LetterPresetPatch, notice?: string) => void;
  onActivateAssist?: () => void;
  onUndo: () => void;
}

type PhraseTab = 'phrases' | 'scenes' | 'builder' | 'titles' | 'ps';

export function PhraseBox({
  state,
  canUndo,
  issueCount = 0,
  onInsertPhrase,
  onApplyPreset,
  onActivateAssist,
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
  const { status, tip } = analyzeLetterContext(state, tier, new Date().getMonth() + 1);

  function handleApplyScene(scene: MicroSceneItem): void {
    onActivateAssist?.();
    onApplyPreset(
      {
        title: scene.title,
        body: scene.body,
        psText: scene.psText,
        stamp: scene.stamp,
        envelopeRitual: scene.ritual,
      },
      'シーンの文面を反映しました'
    );
  }

  function handleConvertTone(): void {
    onActivateAssist?.();
    const converted = convertBodyPoliteness(state.body, tier);
    if (converted !== state.body) onApplyPreset({ body: converted }, '敬語・文体トーンを変換しました');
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

      <ContextTipBar
        tip={tip}
        status={status}
        issueCount={issueCount}
        onApply={() =>
          onApplyPreset(
            { body: appendPhraseToBody(state.body, tip.phrase, tip.position) },
            'ことばアシストの提案を反映しました'
          )
        }
      />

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
            onClick={() => {
              onActivateAssist?.();
              setPhraseTab(tab);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {phraseTab === 'phrases' && (
        <PhrasesTab
          healingGroups={healingGroups}
          suggestions={suggestions}
          onInsertPhrase={onInsertPhrase}
        />
      )}
      {phraseTab === 'scenes' && <MicroSceneTab onApplyScene={handleApplyScene} />}
      {phraseTab === 'builder' && (
        <EpisodeBuilderTab
          tier={tier}
          onInsertParagraph={(paragraph) => {
            onActivateAssist?.();
            onApplyPreset(
              { body: appendPhraseToBody(state.body, paragraph, 'end') },
              '3つの質問から文面を追加しました'
            );
          }}
        />
      )}
      {phraseTab === 'titles' && (
        <div className="phrase-box__chips">
          {titles.map((title) => (
            <button
              key={title}
              type="button"
              className="phrase-chip"
              onClick={() => {
                onActivateAssist?.();
                onApplyPreset({ title }, 'タイトルを設定しました');
              }}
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
              onClick={() => {
                onActivateAssist?.();
                onApplyPreset({ psText: ps }, '追伸を設定しました');
              }}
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
