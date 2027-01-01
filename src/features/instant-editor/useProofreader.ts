import { useEffect, useRef, useState } from 'react';
import type { ProofreadIssue } from '../../core/proofreadTypes';

interface UseProofreaderOptions {
  text: string;
  enabled: boolean;
  activated: boolean;
  checkToneConsistency: boolean;
  isComposing: boolean;
}

export function useProofreader({
  text,
  enabled,
  activated,
  checkToneConsistency,
  isComposing,
}: UseProofreaderOptions): { issues: ProofreadIssue[]; analyzerReady: boolean } {
  const [issues, setIssues] = useState<ProofreadIssue[]>([]);
  const [analyzerReady, setAnalyzerReady] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const seqRef = useRef(0);

  useEffect(() => {
    if (!enabled || !activated || typeof Worker === 'undefined') {
      return;
    }
    const worker = new Worker(new URL('../../core/proofreader.worker.ts', import.meta.url), {
      type: 'module',
    });
    workerRef.current = worker;
    worker.onmessage = (
      event: MessageEvent<{ id: number; issues: ProofreadIssue[]; analyzerReady: boolean }>
    ) => {
      if (event.data.id === seqRef.current) {
        setIssues(event.data.issues);
        setAnalyzerReady(event.data.analyzerReady);
      }
    };
    return () => {
      worker.terminate();
      workerRef.current = null;
      setAnalyzerReady(false);
    };
  }, [enabled, activated]);

  useEffect(() => {
    if (!enabled || !activated) {
      setIssues([]);
      return;
    }
    if (isComposing) {
      return;
    }
    const timer = setTimeout(() => {
      const nextId = seqRef.current + 1;
      seqRef.current = nextId;
      if (workerRef.current) {
        workerRef.current.postMessage({
          id: nextId,
          text,
          options: { checkToneConsistency },
        });
        return;
      }
      void import('../../core/proofreader').then(({ proofreadText }) => {
        setIssues(proofreadText(text, undefined, { checkToneConsistency }));
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [text, enabled, activated, checkToneConsistency, isComposing]);

  return { issues, analyzerReady };
}
