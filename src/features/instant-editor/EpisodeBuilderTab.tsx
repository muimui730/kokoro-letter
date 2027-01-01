import { useContext, useState } from 'react';
import { composeEpisodeParagraph } from '../../core/suggestEngine';
import type { PolitenessTier } from '../../core/suggestTypes';
import { EditorAssistContext } from './useEditorHistory';

interface EpisodeBuilderTabProps {
  tier: PolitenessTier;
  onInsertParagraph: (paragraph: string) => void;
  onReplaceParagraph?: (paragraph: string) => void;
}

const MOMENT_CHIPS = ['この前のごはん', '忙しいときのフォロー', 'いつも笑顔でいてくれること'];
const KINDNESS_CHIPS = ['丁寧に話を聞いてくれたこと', '相手を気づかう一言をかけてくれたこと', '陰でそっと支えてくれたこと'];
const FEELING_CHIPS = ['またゆっくりお茶しよう', '体調に気をつけて過ごしてね', 'これからもよろしく'];

export function EpisodeBuilderTab({
  tier,
  onInsertParagraph,
  onReplaceParagraph,
}: EpisodeBuilderTabProps) {
  const assist = useContext(EditorAssistContext);
  const [moment, setMoment] = useState('');
  const [kindness, setKindness] = useState('');
  const [feeling, setFeeling] = useState('');
  const [noBurden, setNoBurden] = useState(true);
  const [insertMode, setInsertMode] = useState<'append' | 'replace'>('append');

  const preview = composeEpisodeParagraph({ moment, kindness, feeling, noBurden }, tier);

  function handleApply(): void {
    if (insertMode === 'replace') {
      if (onReplaceParagraph) {
        onReplaceParagraph(preview);
        return;
      }
      if (assist) {
        assist.onReplaceBody(preview);
        return;
      }
    }
    onInsertParagraph(preview);
  }

  return (
    <div className="episode-builder">
      <div className="builder-field">
        <label className="builder-field__label" htmlFor="ep-occasion">
          ① 相手がしてくれたこと・浮かんだ場面は？
        </label>
        <input
          id="ep-occasion"
          type="text"
          maxLength={40}
          data-testid="builder-occasion"
          value={moment}
          onChange={(e) => setMoment(e.target.value)}
          placeholder="例：先日の打ち合わせ"
        />
        <div className="builder-chips">
          {MOMENT_CHIPS.map((chip) => (
            <button key={chip} type="button" className="mini-chip" onClick={() => setMoment(chip)}>
              {chip}
            </button>
          ))}
        </div>
      </div>

      <div className="builder-field">
        <label className="builder-field__label" htmlFor="ep-highlight">
          ② そこに感じた相手の優しさ・素敵さは？
        </label>
        <input
          id="ep-highlight"
          type="text"
          maxLength={60}
          data-testid="builder-highlight"
          value={kindness}
          onChange={(e) => setKindness(e.target.value)}
          placeholder="例：落ち着いてフォローしてくれたこと"
        />
        <div className="builder-chips">
          {KINDNESS_CHIPS.map((chip) => (
            <button key={chip} type="button" className="mini-chip" onClick={() => setKindness(chip)}>
              {chip}
            </button>
          ))}
        </div>
      </div>

      <div className="builder-field">
        <label className="builder-field__label" htmlFor="ep-wish">
          ③ 今の気持ち・相手への願いは？
        </label>
        <input
          id="ep-wish"
          type="text"
          maxLength={50}
          data-testid="builder-wish"
          value={feeling}
          onChange={(e) => setFeeling(e.target.value)}
          placeholder="例：またゆっくり話そう"
        />
        <div className="builder-chips">
          {FEELING_CHIPS.map((chip) => (
            <button key={chip} type="button" className="mini-chip" onClick={() => setFeeling(chip)}>
              {chip}
            </button>
          ))}
        </div>
      </div>

      <label className="builder-toggle">
        <input
          type="checkbox"
          data-testid="builder-noburden"
          checked={noBurden}
          onChange={(e) => setNoBurden(e.target.checked)}
        />
        <span>「お返事はいらないよ」の安心一言も添える</span>
      </label>

      <div className="micro-scenes__filters" role="group" aria-label="生成文章の反映方法">
        <button
          type="button"
          data-testid="episode-mode-append"
          className={insertMode === 'append' ? 'mini-filter mini-filter--active' : 'mini-filter'}
          onClick={() => setInsertMode('append')}
        >
          本文に追記
        </button>
        <button
          type="button"
          data-testid="episode-mode-replace"
          className={insertMode === 'replace' ? 'mini-filter mini-filter--active' : 'mini-filter'}
          onClick={() => setInsertMode('replace')}
        >
          本文を差し替え
        </button>
      </div>

      <p className="builder-preview" aria-label="組み立てプレビュー">
        {preview}
      </p>

      <button
        type="button"
        className="btn-compose-insert"
        data-testid="compose-episode-btn"
        onClick={handleApply}
      >
        {insertMode === 'replace' ? 'この文章で本文を差し替える' : '+ この文章を本文に追加する'}
      </button>
    </div>
  );
}
