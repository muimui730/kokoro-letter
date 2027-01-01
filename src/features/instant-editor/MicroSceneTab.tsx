import { useState } from 'react';
import { MICRO_SCENES } from '../../core/suggestMicroScenes';
import type { MicroSceneCategory, MicroSceneItem } from '../../core/suggestTypes';

interface MicroSceneTabProps {
  onApplyScene: (scene: MicroSceneItem) => void;
}

export function MicroSceneTab({ onApplyScene }: MicroSceneTabProps) {
  const [filter, setFilter] = useState<'all' | MicroSceneCategory>('all');

  const items =
    filter === 'all' ? MICRO_SCENES : MICRO_SCENES.filter((item) => item.category === filter);

  return (
    <div className="micro-scenes">
      <div className="micro-scenes__filters" role="group" aria-label="シーン分類">
        {([
          ['all', 'すべて (16)'],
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
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className="scene-card"
            data-testid={`apply-scene-${item.id}`}
            onClick={() => onApplyScene(item)}
          >
            <span className="scene-card__top">
              <span className="scene-card__badge">{item.badge}</span>
              <strong className="scene-card__label">{item.label}</strong>
            </span>
            <span className="scene-card__preview">{item.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
