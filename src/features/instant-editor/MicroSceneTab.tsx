import { useMemo, useState } from 'react';
import {
  filterMicroScenes,
  MICRO_SCENES,
  prioritizeSeasonalMicroScenes,
} from '../../core/suggestMicroScenes';
import type { MicroSceneCategory, MicroSceneItem } from '../../core/suggestTypes';

interface MicroSceneTabProps {
  onApplyScene: (scene: MicroSceneItem) => void;
}

export function MicroSceneTab({ onApplyScene }: MicroSceneTabProps) {
  const [filter, setFilter] = useState<'all' | MicroSceneCategory>('all');
  const [query, setQuery] = useState('');

  const seasonal = useMemo(() => prioritizeSeasonalMicroScenes(MICRO_SCENES), []);
  const pinnedSet = useMemo(() => new Set(seasonal.pinnedIds), [seasonal.pinnedIds]);

  const items = useMemo(() => {
    const base =
      filter === 'all'
        ? seasonal.items
        : seasonal.items.filter((item) => item.category === filter);
    return filterMicroScenes(query, base);
  }, [filter, query, seasonal.items]);

  return (
    <div className="micro-scenes">
      <input
        type="search"
        data-testid="scene-search-input"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="シーンを検索（例：誕生日、お礼、お見舞い、母の日）"
        aria-label="シーンを検索"
        style={{
          border: '1px solid var(--border, #e2d9cf)',
          borderRadius: 8,
          padding: '6px 10px',
          fontSize: 12,
          background: '#fff',
        }}
      />

      {seasonal.activeEventLabels.length > 0 && !query.trim() && (
        <div style={{ fontSize: 11, color: '#963322', fontWeight: 700 }}>
          季節のおすすめ（直近2週間）: {seasonal.activeEventLabels.join('・')}
        </div>
      )}

      <div className="micro-scenes__filters" role="group" aria-label="シーン分類">
        {([
          ['all', `すべて (${MICRO_SCENES.length})`],
          ['daily', '日常・推し活'],
          ['milestone', '内祝い・節目'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={filter === key ? 'mini-filter mini-filter--active' : 'mini-filter'}
            onClick={() => setFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="micro-scenes__grid">
        {items.map((item) => {
          const isSeasonalPin = pinnedSet.has(item.id);
          return (
            <button
              key={item.id}
              type="button"
              className="scene-card"
              data-testid={`apply-scene-${item.id}`}
              onClick={() => onApplyScene(item)}
            >
              <span className="scene-card__top">
                <span className="scene-card__badge">{item.badge}</span>
                {isSeasonalPin && (
                  <span
                    className="scene-card__badge"
                    data-testid={`seasonal-pin-${item.id}`}
                    style={{ background: '#fff0d6', color: '#8a4b08' }}
                  >
                    季節おすすめ
                  </span>
                )}
                <strong className="scene-card__label">{item.label}</strong>
              </span>
              <span className="scene-card__preview">{item.title}</span>
            </button>
          );
        })}
        {items.length === 0 && (
          <p style={{ fontSize: 12, color: 'var(--muted, #6b625c)', margin: '6px 0' }}>
            一致するシーンが見つかりませんでした。別のキーワードをお試しください。
          </p>
        )}
      </div>
    </div>
  );
}
