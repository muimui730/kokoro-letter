import type { CuratedSample } from '../../core/seoRoutes';

let boundCleanup: (() => void) | null = null;

function readSampleFromRouteScript(index: number): CuratedSample | null {
  const el = document.getElementById('k-route');
  if (!el?.textContent) return null;
  try {
    const parsed = JSON.parse(el.textContent) as {
      route?: { curatedSamples?: CuratedSample[] };
    };
    return parsed.route?.curatedSamples?.[index] ?? null;
  } catch {
    return null;
  }
}

function extractSample(btn: HTMLElement): CuratedSample | null {
  const rawPayload = btn.dataset.samplePayload;
  if (rawPayload) {
    try {
      const parsed = JSON.parse(rawPayload) as Partial<CuratedSample>;
      if (parsed.title && parsed.body) {
        return {
          label: parsed.label ?? '',
          toName: parsed.toName ?? '',
          title: parsed.title,
          body: parsed.body,
          psText: parsed.psText,
        };
      }
    } catch {
      // Fallback to k-route
    }
  }
  const idx = Number(btn.dataset.sampleIndex);
  return Number.isInteger(idx) && idx >= 0 ? readSampleFromRouteScript(idx) : null;
}

export function hydrateSeoActions(swPath?: string): () => void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return () => {};
  }
  if (swPath && 'serviceWorker' in navigator) {
    void navigator.serviceWorker.register(swPath).catch(() => {});
  }
  if (boundCleanup) return boundCleanup;

  const onClick = (event: MouseEvent): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const btn = target.closest<HTMLElement>('.curated-sample-btn');
    if (!btn) return;
    const sample = extractSample(btn);
    if (!sample) return;

    window.dispatchEvent(new CustomEvent<CuratedSample>('kokoro:apply-sample', { detail: sample }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  document.addEventListener('click', onClick);
  boundCleanup = () => {
    document.removeEventListener('click', onClick);
    boundCleanup = null;
  };
  return boundCleanup;
}
