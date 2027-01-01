import { useEffect } from 'react';
import type { LetterState } from '../../core/letter';
import { extractHashState } from '../../core/shareUrl';

export function useRouteSeo(
  title: string,
  onHydrateSharedState: (state: LetterState) => void,
  onCorruptedUrl: () => void
): void {
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = title;
    }
  }, [title]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const syncFromHash = (): void => {
      const extracted = extractHashState(window.location.hash);
      if (extracted.mode === 'none') {
        return;
      }
      void import('../../core/serializer').then(({ decodeLegacyTokenToState, deserializeLetterState }) => {
        if (extracted.mode === 'd') {
          const res = deserializeLetterState(extracted.payload);
          if (res.ok) onHydrateSharedState(res.state);
          else onCorruptedUrl();
          return;
        }
        const legacyState = decodeLegacyTokenToState(extracted.token);
        if (legacyState) onHydrateSharedState(legacyState);
        else onCorruptedUrl();
      });
    };

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [onHydrateSharedState, onCorruptedUrl]);
}
