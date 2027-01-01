import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { computeHorizontalLayout, computeVerticalLayout, wrapLines } from '../../src/core/canvasLayout';
import { decodePayloadV4, encodePayloadV4 } from '../../src/core/compressionV4';
import { createStateFromTemplate, type LetterState, type LetterTemplate, type PaperStyle } from '../../src/core/letter';
import { proofreadText } from '../../src/core/proofreader';
import {
  decodeLetter,
  decodeLetterAsync,
  deserializeLetterState,
  encodeLetter,
  encodeLetterAsync,
  serializeLetterState,
} from '../../src/core/serializer';
import { buildLineShareHref, buildXShareHref, extractHashState } from '../../src/core/shareUrl';
import { countBodyGraphemes, countGraphemes } from '../../src/core/textMetrics';

const BASE_TEMPLATE: LetterTemplate = {
  id: 'edge-sample', recipient: 'friend', mood: 'thanks', label: 'エッジケーステスト用',
  toName: '大切な友人へ', title: 'ありがとう', body: 'いつも本当にありがとう。',
  fromName: 'タロウより', psText: '追伸：返信はいらないよ。', theme: 'sakura', stamp: '感謝',
};

function makeState(
  overrides: Omit<Partial<LetterState>, 'style'> & { style?: Partial<PaperStyle> } = {}
): LetterState {
  const base = createStateFromTemplate(BASE_TEMPLATE);
  return { ...base, ...overrides, style: { ...base.style, ...(overrides.style ?? {}) } };
}

function build1200CharEmojiBody(): string {
  const chunk = '季節の変わり目に、いつもありがとう！👨‍👩‍👧‍👦🫶🏻❤️‍🔥🏳️‍🌈「無理せず」過ごしてね…(2027/01/01)☆♪\n';
  let out = '';
  while (out.length + chunk.length <= 1200) out += chunk;
  return out + 'あ'.repeat(1200 - out.length);
}

describe('Edge Case 1: Empty body handling', () => {
  it('counts 0 graphemes and returns empty proofread issues without throwing', () => {
    assert.equal(countGraphemes(''), 0);
    assert.equal(countBodyGraphemes(''), 0);
    assert.equal(countBodyGraphemes('  \n\t '), 0);

    assert.deepEqual(proofreadText(''), []);
    assert.deepEqual(
      proofreadText('   \n\t', undefined, {
        checkToneConsistency: true,
        quietMode: true,
        occasionMode: 'celebration',
      }),
      []
    );
  });

  it('round-trips empty body faithfully through sync and async v4 serializers', async () => {
    const emptyState = makeState({ body: '' });

    const token = serializeLetterState(emptyState, [BASE_TEMPLATE]);
    const restoredSync = deserializeLetterState(token, [BASE_TEMPLATE]);
    assert.equal(restoredSync.ok, true);
    if (restoredSync.ok) {
      assert.equal(restoredSync.state.body, '');
      assert.equal(restoredSync.state.toName, BASE_TEMPLATE.toName);
    }

    const hashSync = encodeLetter(emptyState, [BASE_TEMPLATE]);
    const decodedSync = decodeLetter(hashSync, [BASE_TEMPLATE]);
    assert.equal(decodedSync.ok, true);
    if (decodedSync.ok) {
      assert.equal(decodedSync.state.body, '');
    }

    const hashAsync = await encodeLetterAsync(emptyState, [BASE_TEMPLATE]);
    const decodedAsync = await decodeLetterAsync(hashAsync, [BASE_TEMPLATE]);
    assert.equal(decodedAsync.ok, true);
    if (decodedAsync.ok) {
      assert.equal(decodedAsync.state.body, '');
    }
  });
});

describe('Edge Case 2: 1,200-char body + ZWJ compound emojis + layout determinism', () => {
  const zwjEmojis = ['👨‍👩‍👧‍👦', '🫶🏻', '❤️‍🔥', '🏳️‍🌈'] as const;

  it('counts each ZWJ and skin-tone cluster as exactly 1 grapheme', () => {
    for (const emoji of zwjEmojis) {
      assert.equal(countGraphemes(emoji), 1, `Expected ${emoji} to be 1 grapheme`);
      assert.equal(countBodyGraphemes(`\n ${emoji}\t`), 1);
    }
    assert.equal(countGraphemes(zwjEmojis.join('')), zwjEmojis.length);
  });

  it('compresses and restores a 1,200-char ZWJ/punctuation body 100% faithfully via v4', async () => {
    const longBody = build1200CharEmojiBody();
    assert.equal(longBody.length, 1200);
    for (const emoji of zwjEmojis) {
      assert.ok(longBody.includes(emoji));
    }

    const v4Raw = await encodePayloadV4(JSON.stringify({ body: longBody }));
    assert.ok(v4Raw.startsWith('4_'));
    const v4Restored = await decodePayloadV4(v4Raw);
    assert.ok(v4Restored !== null);
    assert.equal(JSON.parse(v4Restored).body, longBody);

    const state = makeState({ body: longBody });
    const hash = await encodeLetterAsync(state, [BASE_TEMPLATE]);
    assert.ok(hash.startsWith('#d=4_'), `Expected #d=4_ prefix, got ${hash.slice(0, 12)}`);

    const decoded = await decodeLetterAsync(hash, [BASE_TEMPLATE]);
    assert.equal(decoded.ok, true);
    if (decoded.ok) {
      assert.equal(decoded.state.body, longBody);
      assert.equal(decoded.state.body.length, 1200);
    }
  });

  it('computes deterministic vertical & horizontal layouts for both 0-char and 1,200-char bodies without NaN', () => {
    const measure = (text: string) => countGraphemes(text) * 20;

    const emptyState = makeState({ body: '', style: { writingMode: 'vertical', fontSize: 18 } });
    const emptyV1 = computeVerticalLayout(emptyState, 900, 620);
    const emptyV2 = computeVerticalLayout(emptyState, 900, 620);
    assert.deepEqual(emptyV1, emptyV2);
    assert.equal(emptyV1.bodyGlyphs.length, 0);
    assert.ok(emptyV1.toGlyphs.length > 0);
    assert.ok(Number.isFinite(emptyV1.bodySize) && emptyV1.bodySize > 0);

    const emptyH = computeHorizontalLayout(emptyState, measure, 1200);
    assert.equal(emptyH.bodyLines.length, 0);
    assert.ok(Number.isFinite(emptyH.height) && emptyH.height > 0);

    const longBody = build1200CharEmojiBody();
    const longState = makeState({ body: longBody, style: { writingMode: 'vertical', fontSize: 18 } });
    const longV1 = computeVerticalLayout(longState, 900, 620);
    const longV2 = computeVerticalLayout(longState, 900, 620);
    assert.deepEqual(longV1, longV2);
    assert.ok(longV1.bodyGlyphs.length > 0);
    assert.ok(Number.isFinite(longV1.bodySize) && longV1.bodySize > 0);
    for (const g of longV1.bodyGlyphs) {
      assert.ok(Number.isFinite(g.x) && Number.isFinite(g.y));
    }
    for (const emoji of zwjEmojis) {
      assert.ok(longV1.bodyGlyphs.some((g) => g.ch === emoji), `Expected intact glyph ${emoji}`);
    }

    const wrapped = wrapLines(longBody, 400, '20px serif', measure);
    assert.ok(wrapped.length > 10);
    assert.equal(wrapped.join('').includes('👨‍👩‍👧‍👦'), true);

    const longH = computeHorizontalLayout(longState, measure, 1200);
    assert.ok(longH.bodyLines.length > 10);
    assert.ok(Number.isFinite(longH.height) && longH.height >= 1200);
  });
});

describe('Edge Case 3: XSS payload resilience in serializer & share URLs', () => {
  const xssBody = '<script>alert(1)</script>\n<img src=x onerror=alert(1)>\njavascript:alert(1)';
  const xssTo = '<script>alert(1)</script>様';
  const xssFrom = 'javascript:alert(1)';

  it('preserves XSS strings as inert plain text across sync and async serialization round-trips', async () => {
    const state = makeState({
      toName: xssTo,
      fromName: xssFrom,
      body: xssBody,
      title: '<img src=x onerror=alert(1)>',
    });

    const syncToken = serializeLetterState(state, [BASE_TEMPLATE]);
    const syncRes = deserializeLetterState(syncToken, [BASE_TEMPLATE]);
    assert.equal(syncRes.ok, true);
    if (syncRes.ok) {
      assert.equal(syncRes.state.body, xssBody);
      assert.equal(syncRes.state.toName, xssTo);
      assert.equal(syncRes.state.fromName, xssFrom);
    }

    const asyncHash = await encodeLetterAsync(state, [BASE_TEMPLATE]);
    const asyncRes = await decodeLetterAsync(asyncHash, [BASE_TEMPLATE]);
    assert.equal(asyncRes.ok, true);
    if (asyncRes.ok) {
      assert.equal(asyncRes.state.body, xssBody);
      assert.equal(asyncRes.state.toName, xssTo);
      assert.equal(asyncRes.state.fromName, xssFrom);
    }
  });

  it('keeps share URLs strictly https:// with encoded payloads and rejects injected hash tokens', () => {
    const state = makeState({ toName: xssTo, fromName: xssFrom, body: xssBody, title: xssFrom });
    const safeShareUrl = 'https://example.com/kokoro-letter/#t=edge-sample';

    const lineMobile = buildLineShareHref(state, safeShareUrl, true);
    const lineDesktop = buildLineShareHref(state, safeShareUrl, false);
    const xHref = buildXShareHref(state, safeShareUrl, { includeHashtag: true });

    for (const href of [lineMobile, lineDesktop, xHref]) {
      assert.ok(href.startsWith('https://'), `Expected https:// URL, got ${href}`);
      assert.equal(href.includes('<script>'), false);
      assert.equal(href.startsWith('javascript:'), false);
    }

    assert.deepEqual(extractHashState('#javascript:alert(1)'), { mode: 'none' });
    const badHash = deserializeLetterState('<script>alert(1)</script>', [BASE_TEMPLATE]);
    assert.equal(badHash.ok, false);
  });
});
