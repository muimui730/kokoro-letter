export interface ProofreadToken {
  surface_form: string;
  pos: string;
  pos_detail_1?: string;
  conjugated_form?: string;
  basic_form?: string;
  word_position?: number;
}

export interface ProofreadOptions {
  checkToneConsistency: boolean;
  occasionMode?: 'default' | 'celebration' | 'care' | 'apology';
  quietMode?: boolean;
}

export type ProofreadKind =
  | 'char_repeat'
  | 'particle_dup'
  | 'redundant'
  | 'tone'
  | 'taboo'
  | 'blaming'
  | 'monotone'
  | 'word_repeat'
  | 'quiet';

export interface ProofreadIssue {
  id: string;
  kind: ProofreadKind;
  start: number;
  end: number;
  original: string;
  replacement: string;
  message: string;
}

export function applyProofreadFix(text: string, issue: ProofreadIssue): string {
  if (!issue.original) {
    return text;
  }
  if (text.slice(issue.start, issue.end) === issue.original) {
    return `${text.slice(0, issue.start)}${issue.replacement}${text.slice(issue.end)}`;
  }
  return text.replace(issue.original, issue.replacement);
}
