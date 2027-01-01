import type { LetterState } from '../../core/letter';
import { serializeLetterState } from '../../core/serializer';

self.onmessage = (event: MessageEvent<{ id: number; state: LetterState }>) => {
  const { id, state } = event.data;
  const payload = serializeLetterState(state);
  self.postMessage({ id, payload });
};
