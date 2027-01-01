import { useEffect, useRef, type Dispatch, type SetStateAction } from 'react';
import type { LetterState, LetterTemplate } from '../../core/letter';
import type { AppSettings } from '../settings/draftStorage';

export const loadDraftStorage = () => import('../settings/draftStorage');

export function useDraftSync(
  initialTemplate: LetterTemplate,
  state: LetterState,
  viewMode: string,
  setState: Dispatch<SetStateAction<LetterState>>,
  setSettings: Dispatch<SetStateAction<AppSettings>>
): void {
  const hydratedIdbRef = useRef(false);

  useEffect(() => {
    const hasHash = window.location.hash.length > 2;
    void loadDraftStorage().then(({ hydrateStudioFromIdb }) =>
      hydrateStudioFromIdb(initialTemplate.recipient, initialTemplate.mood, hasHash).then(
        ({ settings, draft }) => {
          hydratedIdbRef.current = true;
          setSettings(settings);
          if (draft) setState(draft);
        }
      )
    );
  }, [initialTemplate.recipient, initialTemplate.mood, setState, setSettings]);

  useEffect(() => {
    if (!hydratedIdbRef.current || viewMode !== 'write') return;
    const timer = setTimeout(() => {
      void loadDraftStorage().then(({ saveDraftToIdb }) => saveDraftToIdb(state));
    }, 400);
    return () => clearTimeout(timer);
  }, [state, viewMode]);
}
