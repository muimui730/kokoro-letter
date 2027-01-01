import type { LetterState } from '../../core/letter';
import { computeCanvasDimensions, drawLetterToContext } from './renderLetterCanvas';

export interface PngWorkerRequest {
  id: number;
  state: LetterState;
}

export type PngWorkerResponse =
  | { id: number; ok: true; blob: Blob }
  | { id: number; ok: false; error: string };

const workerScope = globalThis as unknown as {
  onmessage: ((ev: MessageEvent<PngWorkerRequest>) => void) | null;
  postMessage: (msg: PngWorkerResponse) => void;
};

workerScope.onmessage = async (event: MessageEvent<PngWorkerRequest>) => {
  const { id, state } = event.data;
  try {
    const scratch = new OffscreenCanvas(1080, 100);
    const measureCtx = scratch.getContext('2d');
    if (!measureCtx) {
      throw new Error('OffscreenCanvas 2D measure context unavailable');
    }
    const { width, height } = computeCanvasDimensions(state, measureCtx);
    const out = new OffscreenCanvas(width, height);
    const ctx = out.getContext('2d');
    if (!ctx) {
      throw new Error('OffscreenCanvas 2D output context unavailable');
    }
    drawLetterToContext(ctx, state, width, height);
    const blob = await out.convertToBlob({ type: 'image/png' });
    workerScope.postMessage({ id, ok: true, blob });
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    workerScope.postMessage({ id, ok: false, error });
  }
};
