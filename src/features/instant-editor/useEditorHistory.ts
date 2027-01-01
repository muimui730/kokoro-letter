import { createContext, useCallback, useRef, useState } from 'react';
import type { EnvelopeRitual, LetterState } from '../../core/letter';
import type { ProofreadOptions } from '../../core/proofreadTypes';

export interface EditorSnapshot {
  title: string;
  body: string;
  psText: string;
  stamp: string;
  envelopeRitual: EnvelopeRitual;
}

export function isOmimaiContext(mood: LetterState['mood']): boolean {
  const path = typeof window !== 'undefined' ? window.location.pathname : '';
  return mood === 'care' || path.includes('omimai');
}

export function deriveOccasionMode(mood: LetterState['mood']): ProofreadOptions['occasionMode'] {
  if (mood === 'sorry') return 'apology';
  if (isOmimaiContext(mood)) return 'care';
  if (mood === 'birthday' || mood === 'anniversary') return 'celebration';
  return 'default';
}

export function toEditorSnapshot(state: LetterState): EditorSnapshot {
  return {
    title: state.title,
    body: state.body,
    psText: state.psText,
    stamp: state.stamp,
    envelopeRitual: state.style.envelopeRitual,
  };
}

export interface EditorAssistContextValue {
  body: string;
  lowPressure: boolean;
  onReplaceBody: (nextBody: string) => void;
}

export const EditorAssistContext = createContext<EditorAssistContextValue | null>(null);

interface HistoryStacks<T> {
  past: T[];
  future: T[];
}

function isSameSnapshot<T>(a: T | undefined, b: T): boolean {
  if (!a) return false;
  return JSON.stringify(a) === JSON.stringify(b);
}

export function useEditorHistory<T>(maxSteps = 15) {
  const [stacks, setStacks] = useState<HistoryStacks<T>>({ past: [], future: [] });
  const stacksRef = useRef(stacks);
  stacksRef.current = stacks;

  const push = useCallback(
    (snapshot: T) => {
      setStacks((prev) => {
        if (isSameSnapshot(prev.past[prev.past.length - 1], snapshot)) {
          return prev;
        }
        const nextPast = [...prev.past, snapshot].slice(-maxSteps);
        const next = { past: nextPast, future: [] };
        stacksRef.current = next;
        return next;
      });
    },
    [maxSteps]
  );

  const undo = useCallback(
    (current: T): T | null => {
      const prev = stacksRef.current;
      if (prev.past.length === 0) return null;
      const target = prev.past[prev.past.length - 1];
      const next: HistoryStacks<T> = {
        past: prev.past.slice(0, -1),
        future: [current, ...prev.future].slice(0, maxSteps),
      };
      stacksRef.current = next;
      setStacks(next);
      return target;
    },
    [maxSteps]
  );

  const redo = useCallback(
    (current: T): T | null => {
      const prev = stacksRef.current;
      if (prev.future.length === 0) return null;
      const [target, ...restFuture] = prev.future;
      const next: HistoryStacks<T> = {
        past: [...prev.past, current].slice(-maxSteps),
        future: restFuture,
      };
      stacksRef.current = next;
      setStacks(next);
      return target;
    },
    [maxSteps]
  );

  const reset = useCallback(() => {
    const empty: HistoryStacks<T> = { past: [], future: [] };
    stacksRef.current = empty;
    setStacks(empty);
  }, []);

  return {
    push,
    undo,
    redo,
    reset,
    canUndo: stacks.past.length > 0,
    canRedo: stacks.future.length > 0,
    undoCount: stacks.past.length,
    redoCount: stacks.future.length,
  };
}
