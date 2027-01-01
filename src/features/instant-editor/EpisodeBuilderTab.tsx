import { useState } from 'react';
import { composeEpisodeParagraph } from '../../core/suggestEngine';
import type { PolitenessTier } from '../../core/suggestTypes';

interface EpisodeBuilderTabProps {
  tier: PolitenessTier;
  onInsertParagraph: (paragraph: string) => void;
}

const OCCASION_CHIPS = ['この前のごはん', '忙しいときのフォロー', 'いつも笑顔でいてくれること'];
const HIGHLIGHT_CHIPS = ['話を丁寧に聞いてくれたこと', 'さりげない一言に救われたこと', '準備を頑張ってくれたこと'];
const WISH_CHIPS = ['またゆっくりお茶しよう', '体調に気をつけて過ごしてね', 'これからもよろしく'];

export function EpisodeBuilderTab({ tier, onInsertParagraph }: EpisodeBuilderTabProps) {
  const [occasion, setOccasion] = useState('');
  const [highlight, setHighlight] = useState('');
  const [wish, setWish] = useState('');

  const preview = composeEpisodeParagraph({ occasion, highlight, wish }, tier);

  return (
    <div className="episode-builder">
      <div className="builder-field">
        <label className="builder-field__label" htmlFor="ep-occasion">
          ① きっかけ（いつ・どんな時）
        </label>
        <input
          id="ep-occasion"
          type="text"
          maxLength={40}
          data-testid="builder-occasion"
          value={occasion}
          onChange={(e) => setOccasion(e.target.value)}
          placeholder="例：先日のプロジェクト"
        />
        <div className="builder-chips">
          {OCCASION_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              className="mini-chip"
              onClick={() => setOccasion(chip)}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      <div className="builder-field">
        <label className="builder-field__label" htmlFor="ep-highlight">
          ② 嬉しかったこと・助かった点
        </label>
        <input
          id="ep-highlight"
          type="text"
          maxLength={60}
          data-testid="builder-highlight"
          value={highlight}
          onChange={(e) => setHighlight(e.target.value)}
          placeholder="例：優しく声をかけてくれたこと"
        />
        <div className="builder-chips">
          {HIGHLIGHT_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              className="mini-chip"
              onClick={() => setHighlight(chip)}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      <div className="builder-field">
        <label className="builder-field__label" htmlFor="ep-wish">
          ③ これからの一言（結び）
        </label>
        <input
          id="ep-wish"
          type="text"
          maxLength={50}
          data-testid="builder-wish"
          value={wish}
          onChange={(e) => setWish(e.target.value)}
          placeholder="例：またゆっくりお茶しよう"
        />
        <div className="builder-chips">
          {WISH_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              className="mini-chip"
              onClick={() => setWish(chip)}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      <p className="builder-preview" aria-label="組み立てプレビュー">
        {preview}
      </p>

      <button
        type="button"
        className="btn-compose-insert"
        data-testid="compose-episode-btn"
        onClick={() => onInsertParagraph(preview)}
      >
        + この文章を本文に追加する
      </button>
    </div>
  );
}
