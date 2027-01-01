import fs from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const NEW_EVENT_LPS = [
  '/birthday',
  '/soubetsu',
  '/uchiiwai',
  '/oshikatsu',
  '/mother',
  '/father',
  '/keiro',
  '/sotsugyo',
  '/nengajo',
  '/omimai',
] as const;

test.describe('Step 2 Comprehensive Feature, UX, Compression & SEO Audit', () => {
  test('Worker A: quiet mode fix, undo/redo, draft compare vault, family 20px chip, kanji digits & scene search', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (e) => pageErrors.push(e.message));

    await page.goto('/');
    const body = page.getByTestId('body-textarea');
    await expect(body).toBeVisible();

    const initialVal = await body.inputValue();
    await body.fill('いつも本当に頑張ってね。ありがとう！');
    await page.getByTestId('quiet-mode-toggle').check();

    const fixBtn = page.getByTestId('proofread-fix').first();
    await expect(fixBtn).toBeVisible({ timeout: 8000 });
    await fixBtn.click();
    await expect(body).toHaveValue(/自分のペースで過ごしてね/);

    await page.getByTestId('undo-btn').click();
    await expect(body).toHaveValue('いつも本当に頑張ってね。ありがとう！');
    await page.getByTestId('redo-btn').click();
    await expect(body).toHaveValue(/自分のペースで過ごしてね/);

    await page.getByTestId('recipient-family').click();
    const familyOptBtn = page.getByTestId('family-optimize-btn');
    await expect(familyOptBtn).toBeVisible();
    await familyOptBtn.click();
    await expect(familyOptBtn).toHaveCount(0);

    await page.getByTestId('open-customize').click();
    await page.getByTestId('sheet-tab-text').click();
    await page.getByTestId('writing-vertical').click();
    await page.getByTestId('close-customize').click();
    await body.fill('2027年3月15日にありがとう。');
    await page.getByTestId('kanji-numeral-btn').click();
    await expect(body).toHaveValue(/二〇二七年三月十五日/);

    await page.getByTestId('open-draft-vault').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');

    await page.getByTestId('phrase-tab-scenes').click();
    await page.getByTestId('scene-search-input').fill('誕生');
    await expect(page.locator('[data-testid^="apply-scene-"]').first()).toBeVisible();

    expect(initialVal.length).toBeGreaterThan(0);
    expect(pageErrors).toEqual([]);
  });

  test('Worker B: dark mode, custom sealMark, scratch ritual with reduced motion, manifest, sw.js & local woff2', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    const pageErrors: string[] = [];
    page.on('pageerror', (e) => pageErrors.push(e.message));

    await page.goto('/');
    for (const asset of ['/manifest.webmanifest', '/sw.js', '/fonts/klee-one-jp-1.woff2']) {
      const res = await page.request.get(asset);
      expect(res.status(), asset).toBe(200);
    }

    await page.getByTestId('open-settings').click();
    await page.getByTestId('toggle-dark-mode').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.keyboard.press('Escape');

    await page.getByTestId('open-customize').click();
    await page.getByTestId('seal-mark-input').fill('寿');
    await page.getByRole('button', { name: 'スクラッチ', exact: false }).click();
    await page.getByTestId('close-customize').click();

    await page.getByTestId('preview-envelope').click();
    await expect(page.getByTestId('envelope-overlay')).toHaveAttribute('data-envelope-ritual', 'scratch');
    await expect(page.getByTestId('envelope-seal-mark')).toHaveText('寿');

    await page.getByTestId('open-envelope').click();
    await expect(page.getByTestId('letter-preview')).toBeVisible();
    await expect(page.getByTestId('envelope-overlay')).toHaveCount(0);

    expect(pageErrors).toEqual([]);
    await context.close();
  });

  test('Worker C: X intent URL, offline SVG QR modal, story 9:16 PNG, and v4 round-trip read reaction', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (e) => pageErrors.push(e.message));

    await page.goto('/');
    await page.getByTestId('body-textarea').fill('ずっと伝えたかった感謝の手紙。'.repeat(12));
    await page.getByTestId('share-teaser-select').selectOption('gentle');

    const xLink = page.getByTestId('share-x');
    await expect(xLink).toHaveAttribute('href', /^https:\/\/x\.com\/intent\/post\?/);
    const xHref = (await xLink.getAttribute('href')) ?? '';
    expect(decodeURIComponent(xHref)).toContain('#こころレター');

    await page.getByTestId('open-qr-modal').click();
    const qrModal = page.getByTestId('qr-modal');
    await expect(qrModal).toBeVisible({ timeout: 10000 });
    await expect(qrModal.locator('img')).toHaveAttribute('src', /^data:image\/svg\+xml/);
    await page.keyboard.press('Escape');

    const storyDlPromise = page.waitForEvent('download');
    await page.getByTestId('save-story-png').click();
    const storyDl = await storyDlPromise;
    const pngBuf = await fs.readFile((await storyDl.path())!);
    expect(pngBuf.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    expect(pngBuf.readUInt32BE(16)).toBe(1080);
    expect(pngBuf.readUInt32BE(20)).toBe(1920);

    await expect.poll(async () => (await page.getByTestId('copy-url').getAttribute('data-share-url')) ?? '', { timeout: 6000 }).toContain('#d=4_');
    const shareUrl = (await page.getByTestId('copy-url').getAttribute('data-share-url'))!;
    const hash = new URL(shareUrl).hash;

    const recvPage = await page.context().newPage();
    await recvPage.goto(`/${hash}`);
    await expect(recvPage.getByTestId('envelope-overlay')).toBeVisible();
    await recvPage.getByTestId('open-envelope').click();
    await expect(recvPage.getByTestId('received-banner')).toBeVisible();
    await recvPage.getByTestId('quick-reaction-btn').first().click();
    await expect(recvPage.getByTestId('received-banner')).toContainText('コピーしました');
    await recvPage.close();

    expect(pageErrors).toEqual([]);
  });

  test('Worker D: 10 new SSG LPs, per-LP OGP PNGs, curated 1-tap sample, relay & 390px mobile zero-overflow zero-external-req', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    const externalRequests: string[] = [];
    const pageErrors: string[] = [];
    page.on('pageerror', (e) => pageErrors.push(e.message));
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith('http://127.0.0.1:4179') && !url.startsWith('data:') && !url.startsWith('blob:')) {
        externalRequests.push(url);
      }
    });

    for (const lp of NEW_EVENT_LPS) {
      const res = await page.request.get(lp);
      expect(res.status(), lp).toBe(200);
      const html = await res.text();
      expect(html).toContain(`<link rel="canonical"`);
      expect(html).toContain(`/ogp${lp}.png`);
      const ogRes = await page.request.get(`/ogp${lp}.png`);
      expect(ogRes.status(), `/ogp${lp}.png`).toBe(200);
    }

    await page.goto('/birthday');
    const cls = await page.evaluate(() => new Promise<number>((resolve) => {
      let total = 0;
      const obs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const e = entry as PerformanceEntry & { hadRecentInput?: boolean; value?: number };
          if (!e.hadRecentInput) total += e.value ?? 0;
        }
      });
      obs.observe({ type: 'layout-shift', buffered: true });
      setTimeout(() => { obs.disconnect(); resolve(total); }, 250);
    }));
    expect(cls).toBe(0);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);

    await page.locator('.curated-sample-btn').first().click();
    await expect(page.getByTestId('letter-preview')).toBeVisible();

    await page.getByTestId('toggle-relay-btn').click();
    const relaySection = page.getByTestId('relay-section');
    await expect(relaySection).toBeVisible();
    await relaySection.locator('input').first().fill('たろう');
    await relaySection.locator('textarea, input').nth(1).fill('お誕生日おめでとう！');
    await relaySection.locator('button[type="submit"]').click();
    await expect(relaySection).toContainText('お誕生日おめでとう！');

    expect(externalRequests).toEqual([]);
    expect(pageErrors).toEqual([]);
    await context.close();
  });

  test('Step 3 A11y & Portability: skip link, post-envelope focus, corrupted reason & draft JSON export/import', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('skip-link')).toBeFocused();

    await page.getByTestId('hero-demo-envelope').click();
    await page.getByTestId('open-envelope').click();
    await expect.poll(async () => page.evaluate(() => document.activeElement?.id)).toBe('main-content');

    await page.getByTestId('open-settings').click();
    const dlPromise = page.waitForEvent('download');
    await page.getByTestId('export-draft-json').click();
    const dl = await dlPromise;
    const jsonPath = (await dl.path())!;
    const exported = JSON.parse(await fs.readFile(jsonPath, 'utf-8')) as {
      draft: { title: string; body: string };
    };
    exported.draft.title = 'JSON復元タイトル';
    exported.draft.body = 'インポートした感謝の手紙です。';
    await fs.writeFile(jsonPath, JSON.stringify(exported), 'utf-8');

    await page.getByTestId('import-draft-json').setInputFiles(jsonPath);
    await expect(page.getByTestId('import-draft-status')).toContainText('読み込み');
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('letter-body')).toHaveText('インポートした感謝の手紙です。');

    await page.goto('/#d=broken_payload.deadbeef');
    await expect(page.getByTestId('corrupted-url-view')).toBeVisible();
    await expect(page.getByTestId('corrupted-reason')).toBeVisible();
  });
});
