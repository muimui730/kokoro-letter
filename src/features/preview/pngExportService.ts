import type { LetterState } from '../../core/letter';
import type { PngWorkerRequest, PngWorkerResponse } from './png.worker';
import { renderLetterToBlob } from './renderLetterCanvas';

export interface PngActionResult {
  ok: boolean;
  blob: Blob;
  fallbackSuggested: boolean;
}

export type PngExportResult = PngActionResult;

interface PendingJob {
  resolve: (blob: Blob) => void;
  reject: (err: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

const WORKER_TIMEOUT_MS = 6000;
let pngWorker: Worker | null = null;
let nextJobId = 1;
const pendingJobs = new Map<number, PendingJob>();

export function isInAppWebView(ua?: string): boolean {
  const agent = ua ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  return /Line\/|Twitter|FBAN|FBAV|Instagram|MicroMessenger/i.test(agent);
}

function resetWorker(reason: Error): void {
  if (pngWorker) {
    pngWorker.terminate();
    pngWorker = null;
  }
  for (const [id, job] of pendingJobs) {
    clearTimeout(job.timer);
    pendingJobs.delete(id);
    job.reject(reason);
  }
}

function getPngWorker(): Worker {
  if (!pngWorker) {
    pngWorker = new Worker(new URL('./png.worker.ts', import.meta.url), { type: 'module' });
    pngWorker.onmessage = (event: MessageEvent<PngWorkerResponse>) => {
      const msg = event.data;
      const job = pendingJobs.get(msg.id);
      if (!job) return;
      clearTimeout(job.timer);
      pendingJobs.delete(msg.id);
      if (msg.ok) {
        job.resolve(msg.blob);
      } else {
        job.reject(new Error(msg.error || 'PNG worker failed'));
      }
    };
    pngWorker.onerror = (event) => {
      resetWorker(new Error(event.message || 'PNG worker error'));
    };
  }
  return pngWorker;
}

function renderViaWorker(state: LetterState): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    const worker = getPngWorker();
    const id = nextJobId++;
    const timer = setTimeout(() => {
      pendingJobs.delete(id);
      reject(new Error('PNG worker timed out'));
    }, WORKER_TIMEOUT_MS);
    pendingJobs.set(id, { resolve, reject, timer });
    const req: PngWorkerRequest = { id, state };
    worker.postMessage(req);
  });
}

export async function generateLetterPngBlob(state: LetterState): Promise<Blob> {
  if (typeof OffscreenCanvas !== 'undefined' && typeof Worker !== 'undefined') {
    try {
      return await renderViaWorker(state);
    } catch {
      // Fall back seamlessly to main-thread canvas rendering
    }
  }
  return renderLetterToBlob(state);
}

function triggerDomDownload(blob: Blob, filename: string): PngActionResult {
  if (isInAppWebView()) {
    return { ok: false, blob, fallbackSuggested: true };
  }
  let objectUrl: string | null = null;
  try {
    objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    return { ok: true, blob, fallbackSuggested: false };
  } catch {
    return { ok: false, blob, fallbackSuggested: true };
  } finally {
    if (objectUrl) {
      const toRevoke = objectUrl;
      setTimeout(() => URL.revokeObjectURL(toRevoke), 1000);
    }
  }
}

async function ensureStoryDimensions(blob: Blob, bgColor: string): Promise<Blob> {
  if (typeof document === 'undefined' || typeof createImageBitmap !== 'function') {
    return blob;
  }
  let bitmap: ImageBitmap | null = null;
  try {
    bitmap = await createImageBitmap(blob);
    const targetW = 1080;
    const targetH = 1920;
    if (bitmap.width === targetW && bitmap.height === targetH) {
      return blob;
    }
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return blob;
    ctx.fillStyle = bgColor || '#FFF8F6';
    ctx.fillRect(0, 0, targetW, targetH);

    const scale = Math.min((targetW - 72) / bitmap.width, (targetH - 160) / bitmap.height, 1);
    const drawW = Math.round(bitmap.width * scale);
    const drawH = Math.round(bitmap.height * scale);
    const dx = Math.round((targetW - drawW) / 2);
    const dy = Math.round((targetH - drawH) / 2);
    ctx.drawImage(bitmap, dx, dy, drawW, drawH);

    return await new Promise<Blob>((resolve) => {
      canvas.toBlob((out) => resolve(out ?? blob), 'image/png');
    });
  } catch {
    return blob;
  } finally {
    bitmap?.close();
  }
}

export async function downloadLetterPng(state: LetterState): Promise<PngActionResult> {
  const blob = await generateLetterPngBlob(state);
  return triggerDomDownload(blob, `kokoro-letter-${state.recipient}.png`);
}

export async function downloadStoryPng(state: LetterState): Promise<PngExportResult> {
  const storyState: LetterState = {
    ...state,
    style: { ...state.style, aspectRatio: '9:16' },
  };
  const rawBlob = await generateLetterPngBlob(storyState);
  const storyBlob = await ensureStoryDimensions(rawBlob, state.style.bgColor);
  return triggerDomDownload(storyBlob, `kokoro-letter-story-${state.recipient}.png`);
}

export async function shareLetterPng(state: LetterState): Promise<PngActionResult> {
  const blob = await generateLetterPngBlob(state);
  if (typeof navigator !== 'undefined' && typeof File !== 'undefined') {
    const file = new File([blob], `kokoro-letter-${state.recipient}.png`, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ title: state.title || 'こころレター', files: [file] });
        return { ok: true, blob, fallbackSuggested: false };
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return { ok: true, blob, fallbackSuggested: false };
        }
      }
    }
  }
  return triggerDomDownload(blob, `kokoro-letter-${state.recipient}.png`);
}
