import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { computeHorizontalLayout, computeVerticalLayout, wrapLines } from '../../src/core/canvasLayout';
import { decodePayloadV4, encodePayloadV4 } from '../../src/core/compressionV4';
import {
  getContrastRatio,
  getRelativeLuminance,
  isContrastReadable,
  suggestReadableTextColor,
} from '../../src/core/contrast';
import { convertDigitsToKanjiVertical } from '../../src/core/kanjiNumeral';
import { createStateFromTemplate, type LetterState, type LetterTemplate, type PaperStyle } from '../../src/core/letter';
import {
  applyProofreadFix,
  convertCasualToPolitePreview,
  proofreadText,
  suggestPoliteConversions,
} from '../../src/core/proofreader';
import { encodeQrMatrix, renderQrSvg } from '../../src/core/qrEncoder';
import {
  decodeLetterAsync,
  deserializeLetterStateAsync,
  encodeLetterAsync,
} from '../../src/core/serializer';
import { getUpcomingSeasonalEvents } from '../../src/core/suggestCalendar';
import { analyzeLetterContext } from '../../src/core/suggestEngine';
import { isThemeSuggestionApplied, suggestThemeFromText } from '../../src/core/suggestThemeLink';
import { countBodyGraphemes, countGraphemes } from '../../src/core/textMetrics';

const SAMPLE_TEMPLATE: LetterTemplate = {
  id: 'unit-sample',
  recipient: 'friend',
  mood: 'thanks',
  label: '単体テスト用',
  toName: '大切な友人へ',
  title: 'ありがとう',
  body: 'いつも本当にありがとう。',
  fromName: 'タロウより',
  psText: '追伸：返信はいらないよ。',
  theme: 'sakura',
  stamp: '感謝',
};

function makeState(
  overrides: Omit<Partial<LetterState>, 'style'> & { style?: Partial<PaperStyle> } = {}
): LetterState {
  const base = createStateFromTemplate(SAMPLE_TEMPLATE);
  return {
    ...base,
    ...overrides,
    style: { ...base.style, ...(overrides.style ?? {}) },
  };
}

describe('textMetrics (Intl.Segmenter grapheme counting)', () => {
  it('counts standard Japanese text and ignores whitespace in body count', () => {
    assert.equal(countGraphemes(''), 0);
    assert.equal(countGraphemes('ありがとう'), 5);
    assert.equal(countBodyGraphemes('あり がとう\n\t元気？'), 8);
  });

  it('counts each complex emoji grapheme cluster as 1 character', () => {
    const emojis = ['👨‍👩‍👧‍👦', '🇯🇵', '❤️‍🔥', '👍🏽', '👩🏻‍💻'] as const;
    for (const emoji of emojis) {
      assert.equal(countGraphemes(emoji), 1, `Expected ${emoji} to count as 1 grapheme`);
      assert.equal(countBodyGraphemes(` ${emoji}\n`), 1);
    }
    assert.equal(countGraphemes(emojis.join('')), 5);
    assert.equal(countBodyGraphemes(`ありがとう ${emojis.join(' ')}`), 10);
  });

  it('prevents emoji-only body from falsely triggering specificity length threshold in suggestEngine', () => {
    const emojiBody = '👨‍👩‍👧‍👦'.repeat(15);
    assert.ok(emojiBody.length > 58);
    assert.equal(countBodyGraphemes(emojiBody), 15);
    const result = analyzeLetterContext(makeState({ body: emojiBody }), 'casual', 4);
    assert.equal(result.status.specificity, false);
  });
});

describe('proofreader & proofreaderMorph', () => {
  it('detects particle duplication and triple character repetition and applies fixes', () => {
    const text = '君のの優しさがが嬉しすぎいいいよ。';
    const issues = proofreadText(text);
    const kinds = new Set(issues.map((i) => i.kind));
    assert.ok(kinds.has('particle_dup'));
    assert.ok(kinds.has('char_repeat'));
    const first = issues[0];
    assert.equal(applyProofreadFix(text, first), '君の優しさがが嬉しすぎいいいよ。');
  });

  it('suggests polite conversions and converts casual preview', () => {
    const src = '昨日会えて本当に嬉しかった。また行く！';
    const suggestions = suggestPoliteConversions(src);
    assert.ok(suggestions.some((i) => i.original === '嬉しかった' && i.replacement === '嬉しかったです'));
    assert.equal(convertCasualToPolitePreview(src), '昨日会えて本当に嬉しかったです。また行きます！');
  });

  it('detects celebration taboos, apology blaming, and quietMode pressure phrases', () => {
    const celebIssues = proofreadText('重ね重ねおめでとう。これからも別れることなく歩もう。', undefined, {
      checkToneConsistency: false,
      occasionMode: 'celebration',
    });
    assert.ok(celebIssues.some((i) => i.kind === 'taboo' && i.original === '重ね重ね'));
    assert.ok(celebIssues.some((i) => i.kind === 'taboo' && i.original === '別れる'));

    const apologyIssues = proofreadText('あなたのせいだと思うけど、でも仲直りしたい。', undefined, {
      checkToneConsistency: false,
      occasionMode: 'apology',
    });
    assert.ok(apologyIssues.some((i) => i.kind === 'blaming' && i.original === 'あなたのせい'));

    const quietIssues = proofreadText('早く元気になってね。頑張って！', undefined, {
      checkToneConsistency: false,
      quietMode: true,
    });
    assert.ok(quietIssues.some((i) => i.kind === 'quiet' && i.original === '早く元気になって'));
    assert.ok(quietIssues.some((i) => i.kind === 'quiet' && i.original === '頑張って'));
  });
});

describe('canvasLayout (vertical wrapping, kinsoku, rotation)', () => {
  it('wraps lines by grapheme without splitting complex emojis', () => {
    const measure = (text: string) => countGraphemes(text) * 20;
    const lines = wrapLines('あ👨‍👩‍👧‍👦い🇯🇵う', 40, '20px serif', measure);
    assert.deepEqual(lines, ['あ👨‍👩‍👧‍👦', 'い🇯🇵', 'う']);
  });

  it('wraps vertical text into multiple columns, applies head kinsoku, and marks rotated glyphs', () => {
    const state = makeState({
      body: 'あいうえおかきくけこさしすせそたちつてと、なにぬねのー「テスト」。',
      style: { writingMode: 'vertical', fontSize: 18 },
    });
    const layout = computeVerticalLayout(state, 900, 620);
    const xs = new Set(layout.bodyGlyphs.map((g) => g.x));
    assert.ok(xs.size >= 2, 'Expected vertical layout to wrap into multiple columns');

    const comma = layout.bodyGlyphs.find((g) => g.ch === '、');
    const period = layout.bodyGlyphs.find((g) => g.ch === '。');
    assert.ok(comma?.punctOffset);
    assert.ok(period?.punctOffset);

    const dash = layout.bodyGlyphs.find((g) => g.ch === 'ー');
    const openBracket = layout.bodyGlyphs.find((g) => g.ch === '「');
    const closeBracket = layout.bodyGlyphs.find((g) => g.ch === '」');
    assert.equal(dash?.rotate90, true);
    assert.equal(openBracket?.rotate90, true);
    assert.equal(closeBracket?.rotate90, true);
  });

  it('computes horizontal layout with positive height and wrapped body lines', () => {
    const measure = (text: string) => countGraphemes(text) * 18;
    const layout = computeHorizontalLayout(makeState(), measure, 1200);
    assert.equal(layout.height, 1200);
    assert.ok(layout.bodyLines.length >= 1);
  });
});

describe('contrast (WCAG relative luminance & readable ink)', () => {
  it('computes WCAG relative luminance and 21:1 contrast for black on white', () => {
    assert.equal(getRelativeLuminance('#FFFFFF'), 1);
    assert.equal(getRelativeLuminance('#000000'), 0);
    assert.equal(Math.round(getContrastRatio('#FFFFFF', '#000000')), 21);
    assert.equal(isContrastReadable('#FFFFFF', '#CCCCCC'), false);
  });

  it('guarantees >= 4.5 contrast ratio for suggested readable text colors', () => {
    const backgrounds = ['#FFFFFF', '#000000', '#FFF8F6', '#192236', '#F4FAF6', '#767676', '#E5B8B7'];
    for (const bg of backgrounds) {
      const ink = suggestReadableTextColor(bg);
      assert.ok(getContrastRatio(bg, ink) >= 4.5, `Expected readable ink for ${bg}, got ${ink}`);
    }
  });
});

describe('compressionV4 & serializer (#d=4_ round-trip and checksum rejection)', () => {
  it('round-trips JSON via encodePayloadV4/decodePayloadV4 and rejects tampered checksum', async () => {
    const payload = JSON.stringify({ msg: 'ありがとう🌸'.repeat(20), count: 42 });
    const encoded = await encodePayloadV4(payload);
    assert.ok(encoded.startsWith('4_'));
    assert.equal(await decodePayloadV4(encoded), payload);

    const lastChar = encoded.at(-1) === '0' ? '1' : '0';
    const tampered = `${encoded.slice(0, -1)}${lastChar}`;
    assert.equal(await decodePayloadV4(tampered), null);
  });

  it('round-trips long letter state through async v4 serializer and rejects tampered hash', async () => {
    const longBody = '季節の変わり目に、いつも支えてくれてありがとう。'.repeat(12);
    const state = makeState({ body: longBody, toName: '親友へ' });
    const hash = await encodeLetterAsync(state, [SAMPLE_TEMPLATE]);
    assert.ok(hash.startsWith('#d=4_'), `Expected v4 hash prefix, got ${hash.slice(0, 12)}`);

    const decoded = await decodeLetterAsync(hash, [SAMPLE_TEMPLATE]);
    assert.equal(decoded.ok, true);
    if (decoded.ok) {
      assert.equal(decoded.state.body, longBody);
      assert.equal(decoded.state.toName, '親友へ');
    }

    const tamperedPayload = `${hash.slice(3, -1)}${hash.at(-1) === 'a' ? 'b' : 'a'}`;
    const rejected = await deserializeLetterStateAsync(tamperedPayload, [SAMPLE_TEMPLATE]);
    assert.deepEqual(rejected, { ok: false, reason: 'v4_decode_failed' });
  });
});

describe('kanjiNumeral, qrEncoder, suggestCalendar, suggestThemeLink', () => {
  it('converts years, counters, and full-width digits to vertical kanji numerals', () => {
    assert.equal(convertDigitsToKanjiVertical('2027年3月12日'), '二〇二七年三月十二日');
    assert.equal(
      convertDigitsToKanjiVertical('２５歳の記念に15回、No.365ありがとう'),
      '二十五歳の記念に十五回、No.三六五ありがとう'
    );
  });

  it('encodes QR matrix and renders crisp SVG markup', () => {
    const matrix = encodeQrMatrix('https://example.com/#t=partner-thanks');
    assert.ok(matrix.size >= 21);
    assert.equal(matrix.modules.length, matrix.size * matrix.size);
    const svg = renderQrSvg('https://example.com/#t=partner-thanks', 'テストQR');
    assert.ok(svg.startsWith('<svg '));
    assert.ok(svg.includes('aria-label="テストQR"'));
    assert.ok(svg.includes('<path d="M'));
  });

  it('returns upcoming seasonal events sorted by circular day distance', () => {
    const springEvents = getUpcomingSeasonalEvents(new Date(2026, 3, 2), 10);
    assert.equal(springEvents[0]?.id, 'sakura_newlife');

    const yearBoundary = getUpcomingSeasonalEvents(new Date(2026, 11, 29), 5);
    assert.ok(yearBoundary.some((e) => e.id === 'new_year'));
  });

  it('suggests matching theme from text and checks whether already applied', () => {
    const suggestion = suggestThemeFromText('夜空を見上げて', '星がきれいだったね');
    assert.equal(suggestion?.id, 'starlight');
    assert.ok(suggestion);
    const state = makeState();
    assert.equal(isThemeSuggestionApplied(state.style, suggestion), false);
    const appliedStyle = { ...state.style, ...suggestion.stylePatch };
    assert.equal(isThemeSuggestionApplied(appliedStyle, suggestion), true);
  });
});
