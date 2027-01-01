import { useEffect, useMemo, useRef, useState } from 'react';
import type { LetterState, LetterTemplate } from '../../core/letter';
import {
  buildLetterShareUrl,
  buildLineShareHref,
  buildXShareHref,
  DEFAULT_SITE_URL,
  isShareUrlTooLong,
  type ShareTextOptions,
} from '../../core/shareUrl';

export interface ShareLinksState {
  shareUrl: string;
  lineHref: string;
  xHref: string;
  tooLongForUrl: boolean;
}

export function useShareLinks(
  state: LetterState,
  routePath: string,
  options?: ShareTextOptions
): ShareLinksState {
  const [origin, setOrigin] = useState(DEFAULT_SITE_URL);
  const [isMobile, setIsMobile] = useState(false);
  const [payload, setPayload] = useState(() => state.initialHash ?? '');
  const workerRef = useRef<Worker | null>(null);
  const seqRef = useRef(0);
  const seqResultRef = useRef<{ id: number; sync?: string; v4?: string }>({ id: 0 });

  useEffect(() => {
    if (window.location.origin) setOrigin(window.location.origin);
    setIsMobile(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent));
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (state.initialHash) {
      setPayload(state.initialHash);
      return;
    }
    const nextId = seqRef.current + 1;
    seqRef.current = nextId;
    seqResultRef.current = { id: nextId };

    const applyBestForSeq = (syncToken?: string, v4Token?: string) => {
      if (seqRef.current !== nextId || seqResultRef.current.id !== nextId) return;
      if (syncToken !== undefined) seqResultRef.current.sync = syncToken;
      if (v4Token !== undefined) seqResultRef.current.v4 = v4Token;
      const curSync = seqResultRef.current.sync;
      const curV4 = seqResultRef.current.v4;
      if (curSync && curV4) {
        setPayload(curV4.length < curSync.length ? curV4 : curSync);
      } else if (curSync) {
        setPayload(curSync);
      }
    };

    const upgradeToV4 = (templates: readonly LetterTemplate[]) => {
      if (typeof CompressionStream !== 'function') return;
      void import('../../core/serializer').then(async ({ serializeLetterStateAsync }) => {
        const v4 = await serializeLetterStateAsync(state, templates);
        applyBestForSeq(undefined, v4);
      });
    };

    if (!workerRef.current && typeof Worker !== 'undefined') {
      workerRef.current = new Worker(new URL('./share.worker.ts', import.meta.url), { type: 'module' });
    }
    if (workerRef.current) {
      workerRef.current.onmessage = (event: MessageEvent<{ id: number; payload: string }>) => {
        if (event.data.id !== nextId) return;
        applyBestForSeq(event.data.payload, undefined);
      };
      workerRef.current.postMessage({ id: nextId, state });
      if (typeof CompressionStream === 'function') {
        void import('../../generated/templates.baked.json').then((tplMod) => {
          if (seqRef.current === nextId) upgradeToV4(tplMod.default as LetterTemplate[]);
        });
      }
      return;
    }
    void Promise.all([
      import('../../core/serializer'),
      import('../../generated/templates.baked.json'),
    ]).then(([{ serializeLetterState }, tplMod]) => {
      if (seqRef.current !== nextId) return;
      const templates = tplMod.default as LetterTemplate[];
      const syncToken = serializeLetterState(state, templates);
      applyBestForSeq(syncToken, undefined);
      upgradeToV4(templates);
    });
  }, [state]);

  const teaser = options?.teaser;
  const includeHashtag = options?.includeHashtag;

  return useMemo(() => {
    const shareUrl = buildLetterShareUrl(origin, routePath, payload);
    const shareOpts: ShareTextOptions = { teaser, includeHashtag };
    return {
      shareUrl,
      lineHref: buildLineShareHref(state, shareUrl, isMobile, shareOpts),
      xHref: buildXShareHref(state, shareUrl, shareOpts),
      tooLongForUrl: isShareUrlTooLong(shareUrl),
    };
  }, [origin, routePath, payload, state, isMobile, teaser, includeHashtag]);
}
