import { useEffect } from 'react';
import type { LetterState, LetterTemplate } from '../../core/letter';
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
      void Promise.all([
        import('../../core/serializer'),
        import('../../generated/templates.baked.json'),
      ]).then(([{ decodeLegacyTokenToState, deserializeLetterState, resolveTemplateToken }, tplMod]) => {
        const templates = tplMod.default as LetterTemplate[];
        if (extracted.mode === 't') {
          const res = resolveTemplateToken(extracted.templateId, templates);
          if (res.ok) onHydrateSharedState(res.state);
          else onCorruptedUrl();
          return;
        }
        if (extracted.mode === 'd') {
          const res = deserializeLetterState(extracted.payload, templates);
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
