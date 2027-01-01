import type { LetterState, LetterTemplate } from '../../core/letter';
import { serializeLetterState } from '../../core/serializer';
import bakedTemplates from '../../generated/templates.baked.json';

const catalog = bakedTemplates as LetterTemplate[];

self.onmessage = (event: MessageEvent<{ id: number; state: LetterState }>) => {
  const { id, state } = event.data;
  const payload = serializeLetterState(state, catalog);
  self.postMessage({ id, payload });
};
