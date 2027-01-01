import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import type { LetterTemplate } from '../../src/core/letter';
import {
  decodeLetter,
  decodeLetterAsync,
  hydrateHashToState,
  hydrateHashToStateAsync,
} from '../../src/core/serializer';

const TEMPLATES = JSON.parse(
  fs.readFileSync(new URL('../../data/templates.seed.json', import.meta.url), 'utf8')
) as LetterTemplate[];

// Frozen real-world URL hashes captured from v1, v2, v3, #t, and v4 encoders.
// Never re-encode these at test runtime: decoding these literals guarantees permanent backward compatibility.
const FROZEN_GOLDEN_HASHES = {
  v1: '#l=NoIgDghgTgLgdgUyiANCQ5JqHAlQVgyCEGbg+gyAeDKiLoFEMgMgyAWDIGIMgdgyDSRoJi+pgIgyAmDIEEMg9KaASDIDMGQPIMgGIYBgGnNAyvqBrBgo1agIAYAOnEDKDCMDSDIEiGLoAiGQLEMgdQYhgWwYFpQI1BgBW1d5UgGcIAawCuUCKUD4hoFxokAF0gA',
  v2: '#d=N4IgbiBcBMA0IBcCWATKIAOBDATggdgKY4C0CAFlvgNYDOI8O62eRT8AtuhVXQ4gHt0gKsjA08qA7BkCNDIGeGQB0MgDwZ+CdICkGQLqegEQZAhwyBhhkDdDIB+GWfwBG6QBAqgHgsVgQIZA5gyALBkBiDIEB-wFoMgYwYHgRAzArPofAMwYNQH0GcUAkhkBT90CNQGiGQGkGQEiGQBpzQGV9QGsGQEhtQHUGDUAIhkAgBn4AMyZIEEB+hkBbhkAyhlzAKIZ+DHoywF-4wA55QCx-wCm5QDK9dQ0s3Nd+WmUytRGEAE8oAG0QHAEAV3wUQjR4AGIAMV2ADm2ANn4AZkgAFn5KVYB3HCRkfABzfk2TgFZoQ+gAdgYARkO8AANoQisp4GBiMgAMZYYH8fACIgjLDUJY4LCIgQ4Djw-gcJAALyW5CQ1CQIAAuvBaE05vNaP9UejMQwAAwAOh+cC50HesH+nP+sBIeypVIAvkA.5ffe23c4',
  v3: '#d=NoZgNARADghgTgFwHYFM4FoEAsZINYDOEYA3hAgPYQBcEgIgyAmDIEEMgVIqDqDHYEIMgVgyD6DIB4MxCACMaEQBKKgU9NA9gydAUQyAZBkAWDIDEGQID-AHSRLAZgxNAlHaBpBjqAhM0DJqYHMGNr0BADID8GXoGNtQAPeCwJCageIZA0QyBlBkCxDIDWDIBSDIBswWx2bIDhDCqAtgw2QlBEtIC-8YAc8oBY-4Ar8YCH8tKA6DYBbNx0FnFCBACeNGQANkkQcCg1MAAeKAAmEAC+XQC6QA.fe412989',
  template: '#t=partner-thanks',
  v4: '#d=4_ZVDNbhJRGH2Xbz2u3PEqxgUqpY0TMWVcmKbJnG9GnA4QarEdRRRbSWm1UmI0IuHnYc7MMKx8BXNvG124u7nnfOfv3l1HHtZct1KuPqvc8bbLTx7XxdkTryYlSReHRTLMXkTF_JKYiiOelIRBwuArdUodUa8ZRNm4lc4axDhbnq6Hc3HkgZRkc_wz7w82J11i_P8NfeT9q2zRJb4Q8frkG7VFHBNLYkQkxIC-Zu8mxCfzxgXRtuSQGFJ13QvXZzPiM_WMwQGDQ-qQ-ot6RHSIj0ZNY_rIVgHRpB7k4aC4em_Fz4nYoMburTG6bTk2_2gSR8Qo7_vZsnUTqfgxocZZ9JLaJLo2T8tGbVvCbWADmSLGjqrEJdEgPlAjatvSOkS8OX1ji4S2WvI3hjiytWvGi77n_Qt7FIsjT-tSkmK1SOfT3_MeERer1-msSVwTcT5JNmaj0GyBDn1YuZ5BtWHn69iqcTp_Raz-rYPwxrL-XEp7YjyqNffRVm3HFUcqJkfdK--6O9VtT_b37_8B.104d60f9',
} as const;

describe('Legacy & current URL backward compatibility (frozen golden hashes)', () => {
  it('decodes frozen v1 (#l=...) hash without data loss', () => {
    const res = hydrateHashToState(FROZEN_GOLDEN_HASHES.v1, TEMPLATES);
    assert.ok(res && res.ok);
    assert.equal(res.state.templateId, 'legacy');
    assert.equal(res.state.recipient, 'partner');
    assert.equal(res.state.toName, '大切なあなたへ');
    assert.equal(res.state.title, 'ありがとうの手紙');
    assert.equal(res.state.body, 'いつも支えてくれて本当にありがとう。\nこれからもよろしくね。');
    assert.equal(res.state.fromName, '花子より');
    assert.equal(res.state.stamp, '感謝');
    assert.equal(res.state.style.bgColor, '#FFF8F6');
  });

  it('decodes frozen v2 (#d=...) full-state hash including vertical style and stamps', () => {
    const res = decodeLetter(FROZEN_GOLDEN_HASHES.v2, TEMPLATES);
    assert.equal(res.ok, true);
    if (!res.ok) return;
    assert.equal(res.state.toName, '親友のケンジへ');
    assert.equal(res.state.title, 'お祝いメッセージ');
    assert.equal(res.state.body, '合格おめでとう！ずっと頑張っていたのを知っているから本当に嬉しいよ。');
    assert.equal(res.state.fromName, 'タロウより');
    assert.equal(res.state.psText, '追伸：今度お祝いしよう！');
    assert.equal(res.state.stamp, '祝');
    assert.equal(res.state.style.writingMode, 'vertical');
    assert.equal(res.state.style.fontFamily, 'handwriting');
    assert.equal(res.state.style.envelopeRitual, 'mizuhiki');
    assert.deepEqual(res.state.stamps, [
      { id: 's1', stampId: 'sakura', x: 0.72, y: 0.25, scale: 1.1, rotate: -8 },
    ]);
  });

  it('decodes frozen v3 (#d=...) delta hash against real template catalog', () => {
    const res = hydrateHashToState(FROZEN_GOLDEN_HASHES.v3, TEMPLATES);
    assert.ok(res && res.ok);
    const base = TEMPLATES.find((t) => t.id === 'partner-thanks');
    assert.ok(base);
    assert.equal(res.state.templateId, 'partner-thanks');
    assert.equal(res.state.toName, 'いつも優しいあなたへ');
    assert.equal(res.state.title, base.title);
    assert.equal(
      res.state.body,
      '先日はありがとう！\nとても温かい時間でした。また季節が変わるころにお茶しましょうね。'
    );
    assert.equal(res.state.psText, '追伸：返信は気にしないでね。');
    assert.equal(res.state.fromName, base.fromName);
    assert.equal(res.state.style.lineSpacing, 'relaxed');
  });

  it('decodes frozen #t=<id> template shorthand hash', () => {
    const res = hydrateHashToState(FROZEN_GOLDEN_HASHES.template, TEMPLATES);
    assert.ok(res && res.ok);
    const base = TEMPLATES.find((t) => t.id === 'partner-thanks');
    assert.ok(base);
    assert.equal(res.state.templateId, base.id);
    assert.equal(res.state.toName, base.toName);
    assert.equal(res.state.title, base.title);
    assert.equal(res.state.body, base.body);
    assert.equal(res.state.fromName, base.fromName);
    assert.equal(res.state.psText, base.psText);
  });

  it('decodes frozen v4 (#d=4_...) deflate-raw compressed hash asynchronously', async () => {
    const res = await hydrateHashToStateAsync(FROZEN_GOLDEN_HASHES.v4, TEMPLATES);
    assert.ok(res && res.ok);
    assert.equal(res.state.templateId, 'colleague-thanks');
    assert.equal(res.state.toName, '佐藤先輩へ');
    assert.equal(res.state.title, 'プロジェクト完了の御礼');
    assert.equal(
      res.state.body,
      '長期間のプロジェクト、本当にお疲れさまでした。困ったときにいつも的確なアドバイスをくださり、心から感謝しております。先輩のおかげで最後まで走り切ることができました。これからもどうぞよろしくお願いいたします。'
    );
    assert.equal(res.state.fromName, '鈴木より');
    assert.equal(res.state.psText, '追伸：お返事はお気遣いなく、まずはゆっくりお休みください。');
    assert.equal(res.state.style.shape, 'goldfoil');
    assert.equal(res.state.style.envelopeRitual, 'starlight');
  });
});

describe('Corrupted and invalid hash handling (no crash, exact error reasons)', () => {
  it('returns checksum_mismatch when v2/v3 payload or checksum is tampered', () => {
    const tampered = `${FROZEN_GOLDEN_HASHES.v3.slice(0, -1)}0`;
    const res = decodeLetter(tampered, TEMPLATES);
    assert.deepEqual(res, { ok: false, reason: 'checksum_mismatch' });
  });

  it('returns missing_checksum when #d= payload has no dot separator', () => {
    const res = decodeLetter('#d=NoDotPayloadWithoutChecksum', TEMPLATES);
    assert.deepEqual(res, { ok: false, reason: 'missing_checksum' });
  });

  it('returns v4_decode_failed when #d=4_ payload is corrupted or checksum mismatches', async () => {
    const tamperedV4 = `${FROZEN_GOLDEN_HASHES.v4.slice(0, -1)}0`;
    const res1 = await decodeLetterAsync(tamperedV4, TEMPLATES);
    assert.deepEqual(res1, { ok: false, reason: 'v4_decode_failed' });

    const invalidV4 = '#d=4_notValidDeflatePayload.00000000';
    const res2 = await hydrateHashToStateAsync(invalidV4, TEMPLATES);
    assert.deepEqual(res2, { ok: false, reason: 'v4_decode_failed' });
  });

  it('returns unknown_template for nonexistent #t= id or missing v3 base template', () => {
    const res1 = hydrateHashToState('#t=nonexistent-template-9999', TEMPLATES);
    assert.deepEqual(res1, { ok: false, reason: 'unknown_template' });

    const res2 = decodeLetter(FROZEN_GOLDEN_HASHES.v3, []);
    assert.deepEqual(res2, { ok: false, reason: 'unknown_template' });
  });

  it('returns legacy_invalid for corrupted #l= payload', () => {
    const res = hydrateHashToState('#l=!!!corrupted-legacy-payload!!!', TEMPLATES);
    assert.deepEqual(res, { ok: false, reason: 'legacy_invalid' });
  });
});
