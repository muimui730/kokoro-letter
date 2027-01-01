import type { ProofreadIssue, ProofreadOptions, ProofreadToken } from './proofreadTypes';
import {
  APOLOGY_BLAMING,
  CARE_TABOOS,
  CELEBRATION_TABOOS,
  GODAN_U_TO_I,
  ICHIDAN_EXCEPTIONS,
  IGNORED_REPEAT_WORDS,
  POLITE_ENDINGS_FALLBACK,
  QUIET_PRESSURE,
} from './proofreaderMorphDict';

function hasOverlap(list: readonly ProofreadIssue[], start: number, end: number): boolean {
  return list.some((it) => start < it.end && end > it.start);
}

function toPoliteVerb(basic: string): string | null {
  if (basic === 'する') return 'します';
  if (basic === '来る' || basic === 'くる') return '来ます';
  if (basic.length < 2) return null;
  if (ICHIDAN_EXCEPTIONS.has(basic)) {
    return `${basic.slice(0, -1)}ます`;
  }
  const last = basic.slice(-1);
  const mapped = GODAN_U_TO_I[last];
  return mapped ? `${basic.slice(0, -1)}${mapped}ます` : null;
}

function findTokenPoliteIssue(
  text: string,
  tok: ProofreadToken,
  next: ProofreadToken | undefined
): ProofreadIssue | null {
  const atBoundary = !next || /^[。！!\n]$/.test(next.surface_form);
  if (!atBoundary || tok.conjugated_form !== '基本形') return null;
  const start = Math.max(0, (tok.word_position ?? 1) - 1);
  const end = start + tok.surface_form.length;
  if (text.slice(start, end) !== tok.surface_form) return null;

  if (tok.pos === '形容詞') {
    return {
      id: `polite-adj-${start}`,
      kind: 'tone',
      start,
      end,
      original: tok.surface_form,
      replacement: `${tok.surface_form}です`,
      message: `文末を丁寧な「${tok.surface_form}です」に整えられます`,
    };
  }
  if (tok.pos === '動詞' && tok.basic_form) {
    const polite = toPoliteVerb(tok.basic_form);
    if (polite && polite !== tok.surface_form) {
      return {
        id: `polite-v-${start}`,
        kind: 'tone',
        start,
        end,
        original: tok.surface_form,
        replacement: polite,
        message: `文末を丁寧な「${polite}」に整えられます`,
      };
    }
  }
  return null;
}

export function suggestPoliteConversions(
  text: string,
  tokens?: readonly ProofreadToken[]
): ProofreadIssue[] {
  const issues: ProofreadIssue[] = [];
  if (tokens && tokens.length > 0) {
    for (let i = 0; i < tokens.length; i += 1) {
      const issue = findTokenPoliteIssue(text, tokens[i], tokens[i + 1]);
      if (issue) issues.push(issue);
    }
    return issues;
  }

  for (const [regex, replacement] of POLITE_ENDINGS_FALLBACK) {
    regex.lastIndex = 0;
    let m = regex.exec(text);
    while (m) {
      const start = m.index;
      if (!hasOverlap(issues, start, start + m[0].length)) {
        issues.push({
          id: `polite-fb-${start}`,
          kind: 'tone',
          start,
          end: start + m[0].length,
          original: m[0],
          replacement,
          message: `文末を丁寧な「${replacement}」に整えられます`,
        });
      }
      m = regex.exec(text);
    }
  }
  return issues;
}

export function convertCasualToPolitePreview(text: string): string {
  let out = text;
  for (const [regex, replacement] of POLITE_ENDINGS_FALLBACK) {
    out = out.replace(regex, replacement);
  }
  return out;
}

function collectKeywordReplacements(
  text: string,
  pairs: readonly [string, string, string][],
  kind: ProofreadIssue['kind'],
  existing: readonly ProofreadIssue[]
): ProofreadIssue[] {
  const issues: ProofreadIssue[] = [];
  for (const [word, replacement, message] of pairs) {
    let idx = text.indexOf(word);
    while (idx !== -1) {
      const end = idx + word.length;
      if (!hasOverlap(existing, idx, end) && !hasOverlap(issues, idx, end)) {
        issues.push({ id: `${kind}-${idx}-${word}`, kind, start: idx, end, original: word, replacement, message });
      }
      idx = text.indexOf(word, end);
    }
  }
  return issues;
}

export function collectTabooIssues(
  text: string,
  occasionMode: ProofreadOptions['occasionMode'],
  existing: readonly ProofreadIssue[]
): ProofreadIssue[] {
  if (occasionMode === 'celebration') {
    return collectKeywordReplacements(text, CELEBRATION_TABOOS, 'taboo', existing);
  }
  if (occasionMode !== 'care') return [];

  const issues: ProofreadIssue[] = [];
  for (const [regex, replacement, message] of CARE_TABOOS) {
    regex.lastIndex = 0;
    let m = regex.exec(text);
    while (m) {
      const start = m.index;
      const original = m[0];
      const end = start + original.length;
      if (!hasOverlap(existing, start, end) && !hasOverlap(issues, start, end)) {
        issues.push({ id: `taboo-care-${start}`, kind: 'taboo', start, end, original, replacement, message });
      }
      m = regex.exec(text);
    }
  }
  return issues;
}

export function collectBlamingIssues(
  text: string,
  occasionMode: ProofreadOptions['occasionMode'],
  existing: readonly ProofreadIssue[]
): ProofreadIssue[] {
  if (occasionMode !== 'apology') return [];
  const pairs: [string, string, string][] = APOLOGY_BLAMING.map(([orig, rep]) => [
    orig,
    rep,
    '仲直りの手紙ではIメッセージ（「私は〜と感じた」）に言い換えると伝わりやすくなります',
  ]);
  return collectKeywordReplacements(text, pairs, 'blaming', existing);
}

export function collectQuietModeIssues(
  text: string,
  quietMode: boolean | undefined,
  existing: readonly ProofreadIssue[]
): ProofreadIssue[] {
  if (!quietMode) return [];
  const pairs: [string, string, string][] = QUIET_PRESSURE.map(([orig, rep]) => [
    orig,
    rep,
    '静音モード：プレッシャーになりやすい表現を穏やかに言い換えられます',
  ]);
  return collectKeywordReplacements(text, pairs, 'quiet', existing);
}

function detectMonotoneRun(text: string): ProofreadIssue | null {
  const sentences = text.split(/[。！？!\n]+/).map((s) => s.trim()).filter(Boolean);
  let runType: 'masu' | 'desu' | null = null;
  let runCount = 0;

  for (const s of sentences) {
    const kind = /(?:ます|ました)$/.test(s) ? 'masu' : /(?:です|でした)$/.test(s) ? 'desu' : null;
    runCount = kind && kind === runType ? runCount + 1 : kind ? 1 : 0;
    runType = kind;
    if (runCount === 3 && kind) {
      const label = kind === 'masu' ? '〜ます' : '〜です';
      const idx = Math.max(0, text.indexOf(s));
      return {
        id: `monotone-${kind}`,
        kind: 'monotone',
        start: idx,
        end: idx,
        original: '',
        replacement: '',
        message: `文末「${label}」が3回以上続いています。体言止めや別の結びを混ぜると自然なリズムになります。`,
      };
    }
  }
  return null;
}

function detectRepeatedWords(tokens?: readonly ProofreadToken[]): ProofreadIssue[] {
  if (!tokens?.length) return [];
  const issues: ProofreadIssue[] = [];
  const lastPos = new Map<string, number>();
  const reported = new Set<string>();
  const targets = new Set(['名詞', '動詞', '形容詞']);

  for (const tok of tokens) {
    if (!targets.has(tok.pos)) continue;
    const word = tok.basic_form && tok.basic_form !== '*' ? tok.basic_form : tok.surface_form;
    if (word.length < 2 || IGNORED_REPEAT_WORDS.has(word) || reported.has(word)) continue;
    const pos = Math.max(0, (tok.word_position ?? 1) - 1);
    const prev = lastPos.get(word);
    if (prev !== undefined && pos - prev <= 20) {
      reported.add(word);
      issues.push({
        id: `wrep-${pos}-${word}`,
        kind: 'word_repeat',
        start: pos,
        end: pos,
        original: '',
        replacement: '',
        message: `「${word}」が近くで繰り返されています。言い換えると読みやすくなります。`,
      });
    }
    lastPos.set(word, pos);
  }
  return issues;
}

export function collectMonotoneAndRepeatIssues(
  text: string,
  tokens?: readonly ProofreadToken[]
): ProofreadIssue[] {
  const monotone = detectMonotoneRun(text);
  const repeats = detectRepeatedWords(tokens);
  return monotone ? [monotone, ...repeats] : repeats;
}

export function collectMorphProofreadIssues(
  text: string,
  tokens: readonly ProofreadToken[] | undefined,
  options: ProofreadOptions,
  existing: readonly ProofreadIssue[]
): ProofreadIssue[] {
  const collected: ProofreadIssue[] = [];
  const all = () => [...existing, ...collected];
  collected.push(...collectTabooIssues(text, options.occasionMode, all()));
  collected.push(...collectBlamingIssues(text, options.occasionMode, all()));
  collected.push(...collectQuietModeIssues(text, options.quietMode, all()));
  collected.push(...collectMonotoneAndRepeatIssues(text, tokens));
  if (options.checkToneConsistency) {
    const politeSuggestions = suggestPoliteConversions(text, tokens).filter(
      (it) => !hasOverlap(all(), it.start, it.end)
    );
    collected.push(...politeSuggestions.slice(0, 3));
  }
  return collected;
}
