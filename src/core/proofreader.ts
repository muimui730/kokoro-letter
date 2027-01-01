import { collectMorphProofreadIssues } from './proofreaderMorph';
import type { ProofreadIssue, ProofreadOptions, ProofreadToken } from './proofreadTypes';
export type { ProofreadIssue, ProofreadKind, ProofreadOptions, ProofreadToken } from './proofreadTypes';
export { applyProofreadFix } from './proofreadTypes';
export { convertCasualToPolitePreview, suggestPoliteConversions } from './proofreaderMorph';

const TYPO_PAIRS: readonly [string, string, string][] = [
  ['ありがとうございいます', 'ありがとうございます', '「い」が重複しています'],
  ['ございいます', 'ございます', '「い」が重複しています'],
  ['ありがとうう', 'ありがとう', '「う」が重複しています'],
  ['おねがいい', 'おねがい', '「い」が重複しています'],
  ['よろしくく', 'よろしく', '「く」が重複しています'],
  ['おつかれさままでした', 'おつかれさまでした', '「ま」が重複しています'],
  ['まず最初に', '最初に', '意味が重複しています（重言）'],
  ['一番最初', '最初', '意味が重複しています（重言）'],
  ['後で後悔', '後悔', '意味が重複しています（重言）'],
  ['頭痛が痛い', '頭が痛い', '意味が重複しています（重言）'],
  ['必ず絶対', '必ず', '意味が重複しています（重言）'],
  ['過半数を超える', '過半数', '意味が重複しています（重言）'],
];

const PARTICLE_DUP_PAIRS: readonly [RegExp, string][] = [
  [/(?<!も)のの(?=[ぁ-んァ-ヶ一-龠])/g, 'の'],
  [/をを/g, 'を'],
  [/がが/g, 'が'],
  [/にに(?=[ぁ-んァ-ヶ一-龠])/g, 'に'],
  [/へへ(?=[ぁ-んァ-ヶ一-龠])/g, 'へ'],
];

function collectPairIssues(text: string): ProofreadIssue[] {
  const issues: ProofreadIssue[] = [];
  for (const [wrong, right, message] of TYPO_PAIRS) {
    let idx = text.indexOf(wrong);
    while (idx !== -1) {
      const overlaps = issues.some((it) => idx >= it.start && idx < it.end);
      if (!overlaps) {
        issues.push({
          id: `pair-${idx}-${wrong}`,
          kind: message.includes('重言') ? 'redundant' : 'char_repeat',
          start: idx,
          end: idx + wrong.length,
          original: wrong,
          replacement: right,
          message,
        });
      }
      idx = text.indexOf(wrong, idx + wrong.length);
    }
  }
  return issues;
}

function collectPatternIssues(text: string, existing: ProofreadIssue[]): ProofreadIssue[] {
  const issues: ProofreadIssue[] = [];
  for (const [regex, replacement] of PARTICLE_DUP_PAIRS) {
    regex.lastIndex = 0;
    let match = regex.exec(text);
    while (match) {
      const start = match.index;
      const original = match[0];
      const overlaps = existing.some((it) => start < it.end && start + original.length > it.start);
      if (!overlaps) {
        issues.push({
          id: `pdup-${start}`,
          kind: 'particle_dup',
          start,
          end: start + original.length,
          original,
          replacement,
          message: `助詞「${replacement}」が連続しています`,
        });
      }
      match = regex.exec(text);
    }
  }

  const tripleHiragana = /([あ-ん])\1{2,}/g;
  let repeat = tripleHiragana.exec(text);
  while (repeat) {
    const start = repeat.index;
    const original = repeat[0];
    const ch = repeat[1];
    issues.push({
      id: `rep3-${start}`,
      kind: 'char_repeat',
      start,
      end: start + original.length,
      original,
      replacement: ch,
      message: `「${ch}」が連続して入力されています`,
    });
    repeat = tripleHiragana.exec(text);
  }
  return issues;
}

function collectTokenParticleIssues(
  text: string,
  tokens: readonly ProofreadToken[] | undefined,
  existing: ProofreadIssue[]
): ProofreadIssue[] {
  if (!tokens || tokens.length < 2) {
    return [];
  }
  const issues: ProofreadIssue[] = [];
  for (let i = 1; i < tokens.length; i += 1) {
    const prev = tokens[i - 1];
    const curr = tokens[i];
    if (prev.pos !== '助詞' || curr.pos !== '助詞' || prev.surface_form !== curr.surface_form) {
      continue;
    }
    const start = Math.max(0, (prev.word_position ?? 1) - 1);
    const original = prev.surface_form + curr.surface_form;
    if (text.slice(start, start + original.length) !== original) {
      continue;
    }
    const overlaps = existing.some((it) => start < it.end && start + original.length > it.start);
    if (!overlaps) {
      issues.push({
        id: `tokdup-${start}`,
        kind: 'particle_dup',
        start,
        end: start + original.length,
        original,
        replacement: prev.surface_form,
        message: `助詞「${prev.surface_form}」が重複しています`,
      });
    }
  }
  return issues;
}

function collectToneIssue(text: string): ProofreadIssue[] {
  const politeMatch = /(?:です|ます|ました|ません)[。！!\n]/.exec(text);
  const casualMatch = /(?:だよ|だね|だよね|してるよ|するね)[。！!\n]/.exec(text);
  if (!politeMatch || !casualMatch) {
    return [];
  }
  return [
    {
      id: `tone-${casualMatch.index}`,
      kind: 'tone',
      start: casualMatch.index,
      end: casualMatch.index,
      original: '',
      replacement: '',
      message: '敬体（です・ます）と常体が混在しています。トーンを揃えるとより自然です。',
    },
  ];
}

export function proofreadText(
  text: string,
  tokens?: readonly ProofreadToken[],
  options: ProofreadOptions = { checkToneConsistency: false }
): ProofreadIssue[] {
  if (!text.trim()) {
    return [];
  }
  const issues = collectPairIssues(text);
  issues.push(...collectPatternIssues(text, issues));
  issues.push(...collectTokenParticleIssues(text, tokens, issues));
  if (options.checkToneConsistency) {
    issues.push(...collectToneIssue(text));
  }
  issues.push(...collectMorphProofreadIssues(text, tokens, options, issues));
  return issues.sort((a, b) => a.start - b.start);
}
