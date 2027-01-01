import { useEffect, useMemo, useRef, useState } from 'react';
import type { LetterState, LetterTemplate } from '../../core/letter';
import {
  buildLetterShareUrl,
  buildLineShareHref,
  buildXShareHref,
  DEFAULT_SITE_URL,
  isShareUrlTooLong,
} from '../../core/shareUrl';

export interface ShareLinksState {
  shareUrl: string;
  lineHref: string;
  xHref: string;
  tooLongForUrl: boolean;
}

export function useShareLinks(state: LetterState, routePath: string): ShareLinksState {
  const [origin, setOrigin] = useState(DEFAULT_SITE_URL);
  const [isMobile, setIsMobile] = useState(false);
  const [payload, setPayload] = useState(() => state.initialHash ?? '');
  const workerRef = useRef<Worker | null>(null);
  const seqRef = useRef(0);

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
    if (!workerRef.current && typeof Worker !== 'undefined') {
      const worker = new Worker(new URL('./share.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = (event: MessageEvent<{ id: number; payload: string }>) => {
        if (event.data.id === seqRef.current) setPayload(event.data.payload);
      };
      workerRef.current = worker;
    }
    if (workerRef.current) {
      workerRef.current.postMessage({ id: nextId, state });
      return;
    }
    void Promise.all([
      import('../../core/serializer'),
      import('../../generated/templates.baked.json'),
    ]).then(([{ serializeLetterState }, tplMod]) => {
      if (seqRef.current === nextId) {
        setPayload(serializeLetterState(state, tplMod.default as LetterTemplate[]));
      }
    });
  }, [state]);

  return useMemo(() => {
    const shareUrl = buildLetterShareUrl(origin, routePath, payload);
    return {
      shareUrl,
      lineHref: buildLineShareHref(state, shareUrl, isMobile),
      xHref: buildXShareHref(state, shareUrl),
      tooLongForUrl: isShareUrlTooLong(shareUrl),
    };
  }, [origin, routePath, payload, state, isMobile]);
}
