import { useEffect } from 'react';
import type { LetterState, LetterTemplate } from '../../core/letter';

export function useRouteSeo(
  title: string,
  onHydrateSharedState: (state: LetterState) => void,
  onCorruptedUrl: (reason?: string) => void
): void {
  useEffect(() => {
    document.title = title;
  }, [title]);

  useEffect(() => {
    const syncFromHash = (): void => {
      if (window.location.hash.length <= 2) return;
      void Promise.all([
        import('../../core/serializer'),
        import('../../generated/templates.baked.json'),
      ]).then(([{ hydrateHashToStateAsync }, tplMod]) =>
        hydrateHashToStateAsync(window.location.hash, tplMod.default as LetterTemplate[]).then((res) => {
          if (!res) return;
          if (res.ok) onHydrateSharedState(res.state);
          else onCorruptedUrl(res.reason);
        })
      );
    };

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [onHydrateSharedState, onCorruptedUrl]);
}
