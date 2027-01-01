import fs from 'node:fs/promises';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const DIST_DIR = path.resolve(process.cwd(), 'dist');

async function walkFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const list: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) list.push(...(await walkFiles(full)));
    else list.push(full);
  }
  return list;
}

test.describe('Phase 3 Production Release Audit Gates', () => {
  test('1. SEO & Crawler completeness: all 10 static HTML pages, OGP 1200x630, JSON-LD, sitemap, and auto-selection', async ({ page }) => {
    const ogpBuf = await fs.readFile(path.join(DIST_DIR, 'ogp.png'));
    expect(ogpBuf.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    expect(ogpBuf.readUInt32BE(16)).toBe(1200);
    expect(ogpBuf.readUInt32BE(20)).toBe(630);

    const htmlChecks = [
      { route: '/', file: 'index.html', expectedRecipient: 'partner', expectedMood: 'thanks' },
      { route: '/partner', file: 'partner/index.html', expectedRecipient: 'partner', expectedMood: 'thanks' },
      { route: '/friend', file: 'friend/index.html', expectedRecipient: 'friend', expectedMood: 'thanks' },
      { route: '/family', file: 'family/index.html', expectedRecipient: 'family', expectedMood: 'thanks' },
      { route: '/cheer', file: 'cheer/index.html', expectedRecipient: 'bestfriend', expectedMood: 'cheer' },
      { route: '/yoroshiku', file: 'yoroshiku/index.html', expectedRecipient: 'partner', expectedMood: 'yoroshiku' },
      { route: '/sorry', file: 'sorry/index.html', expectedRecipient: 'partner', expectedMood: 'sorry' },
      { route: '/anniversary', file: 'anniversary/index.html', expectedRecipient: 'partner', expectedMood: 'anniversary' },
      { route: '/parents', file: 'parents/index.html', expectedRecipient: 'family', expectedMood: 'thanks' },
      { route: '/work', file: 'work/index.html', expectedRecipient: 'colleague', expectedMood: 'thanks' },
    ] as const;

    const seenTitles = new Set<string>();
    for (const item of htmlChecks) {
      const html = await fs.readFile(path.join(DIST_DIR, item.file), 'utf-8');
      expect(html).toContain('<link rel="canonical"');
      expect(html).toContain('property="og:image"');
      expect(html).toContain('/ogp/');
      expect(html).toContain('name="twitter:card" content="summary_large_image"');

      await page.goto(item.route);
      const title = await page.title();
      expect(seenTitles.has(title)).toBe(false);
      seenTitles.add(title);

      await expect(page.getByTestId(`recipient-${item.expectedRecipient}`)).toHaveAttribute(
        'aria-selected',
        'true'
      );
      await expect(page.getByTestId(`mood-${item.expectedMood}`)).toHaveAttribute(
        'aria-pressed',
        'true'
      );

      const ldTexts = await page.locator('script[type="application/ld+json"]').allInnerTexts();
      const parsed = ldTexts.map((txt) => JSON.parse(txt) as { '@type'?: string });
      const types = parsed.map((obj) => obj['@type']);
      expect(types).toContain('WebApplication');
      expect(types).toContain('FAQPage');
      expect(types).toContain('BreadcrumbList');
    }

    const sitemap = await fs.readFile(path.join(DIST_DIR, 'sitemap.xml'), 'utf-8');
    expect(sitemap).toContain('/yoroshiku');
    expect(sitemap).toContain('/anniversary');
    expect(sitemap).toContain('/work');
    const robots = await fs.readFile(path.join(DIST_DIR, 'robots.txt'), 'utf-8');
    expect(robots).toContain('Sitemap:');
  });

  test('2. Security & secret leak audit: zero DB URLs or secret env names in dist/', async () => {
    const files = await walkFiles(DIST_DIR);
    const forbidden = ['NEON_DEV_READONLY_URL', 'postgres://', 'postgresql://'];
    for (const file of files) {
      if (!/\.(html|js|css|json|xml|txt|svg)$/i.test(file)) continue;
      const content = await fs.readFile(file, 'utf-8');
      for (const word of forbidden) {
        expect(content.includes(word)).toBe(false);
      }
    }
  });

  test('3. CWV CLS === 0.00, 20x edit-preview heap growth < 10MB, and zero external requests', async ({ page, context }) => {
    const externalRequests: string[] = [];
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith('http://127.0.0.1:4179') && !url.startsWith('data:') && !url.startsWith('blob:')) {
        externalRequests.push(url);
      }
    });

    await page.addInitScript(() => {
      const win = window as unknown as { __clsScore: number };
      win.__clsScore = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const shift = entry as PerformanceEntry & { hadRecentInput?: boolean; value?: number };
          if (!shift.hadRecentInput && typeof shift.value === 'number') {
            win.__clsScore += shift.value;
          }
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const cls = await page.evaluate(() => (window as unknown as { __clsScore: number }).__clsScore);
    expect(cls).toBe(0);

    const cdp = await context.newCDPSession(page);
    await cdp.send('Performance.enable');
    await cdp.send('HeapProfiler.enable');
    await cdp.send('HeapProfiler.collectGarbage');
    const beforeMetrics = await cdp.send('Performance.getMetrics');
    const beforeHeap =
      beforeMetrics.metrics.find((m) => m.name === 'JSHeapUsedSize')?.value ?? 0;

    const textarea = page.getByTestId('body-textarea');
    for (let i = 0; i < 20; i += 1) {
      await textarea.fill(`手紙の往復編集テスト第${i + 1}回目です。ありがとう。`);
      await page.getByTestId('open-customize').click();
      await expect(page.getByTestId('customize-sheet')).toBeVisible();
      await page.getByTestId('close-customize').click();
    }

    await cdp.send('HeapProfiler.collectGarbage');
    const afterMetrics = await cdp.send('Performance.getMetrics');
    const afterHeap =
      afterMetrics.metrics.find((m) => m.name === 'JSHeapUsedSize')?.value ?? 0;

    expect(afterHeap - beforeHeap).toBeLessThan(10 * 1024 * 1024);
    expect(externalRequests).toEqual([]);
  });

  test('4. Code quality LOC audit: every file in src/ and scripts/ is <= 300 LOC', async () => {
    const srcFiles = await walkFiles(path.resolve(process.cwd(), 'src'));
    const scriptFiles = await walkFiles(path.resolve(process.cwd(), 'scripts'));
    for (const file of [...srcFiles, ...scriptFiles]) {
      const content = await fs.readFile(file, 'utf-8');
      const lineCount = content.split(/\r?\n/).length;
      expect(lineCount, `${file} exceeded 300 LOC (${lineCount})`).toBeLessThanOrEqual(300);
    }
  });

  test('5. P.S., vertical writing, goldfoil, butterfly stamp, and unified healing phrases round-trip', async ({ page, context }) => {
    await page.goto('/sorry');
    await expect(page.getByTestId('mood-sorry')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('心理学・文法')).toHaveCount(0);

    await page.getByTestId('ps-input').fill('追伸：返信は落ち着いてからで大丈夫だよ。');
    await page.getByTestId('phrase-tab-phrases').click();
    await page.getByRole('button', { name: /\+ .*大切な関係だから/ }).click();
    await expect
      .poll(async () => page.getByTestId('copy-url').getAttribute('data-share-url'))
      .toContain('#d=');
    const beforeCustomUrl = await page.getByTestId('copy-url').getAttribute('data-share-url');

    await page.getByTestId('open-customize').click();
    await page.getByTestId('shape-goldfoil').click();
    await page.getByTestId('sheet-tab-text').click();
    await page.getByTestId('writing-vertical').click();
    await page.getByTestId('sheet-tab-stamps').click();
    await page.getByTestId('add-stamp-butterfly').click();
    await page.getByTestId('close-customize').click();

    await expect(page.getByTestId('letter-preview')).toHaveAttribute('data-writing-mode', 'vertical');
    await expect(page.getByTestId('letter-ps')).toContainText('返信は落ち着いてから');
    await expect(page.getByTestId('placed-stamp-butterfly')).toBeVisible();

    await expect
      .poll(async () => page.getByTestId('copy-url').getAttribute('data-share-url'))
      .not.toBe(beforeCustomUrl);
    const shareUrl = await page.getByTestId('copy-url').getAttribute('data-share-url');
    const hash = shareUrl!.slice(shareUrl!.indexOf('#'));

    const page2 = await context.newPage();
    await page2.goto(`/${hash}`);
    await page2.getByTestId('open-envelope').click();
    await expect(page2.getByTestId('letter-preview')).toHaveAttribute('data-writing-mode', 'vertical');
    await expect(page2.getByTestId('letter-ps')).toContainText('返信は落ち着いてから');
    await expect(page2.getByTestId('placed-stamp-butterfly')).toBeVisible();
    await page2.close();
  });

  test('6. Seamlessly integrated healing context tip, 3-question builder, kintsugi + mizuhiki round-trip & 3-sec reply', async ({ page, context }) => {
    await page.goto('/');

    // Hero 1-tap unboxing demo
    await page.getByTestId('hero-demo-envelope').click();
    await expect(page.getByTestId('envelope-overlay')).toBeVisible();
    await page.getByTestId('open-envelope').click();
    await expect(page.getByTestId('letter-preview')).toBeVisible();

    // Japanese sumimasen apology-only check -> gratitude tip enrichment + Undo
    const textarea = page.getByTestId('body-textarea');
    await textarea.fill('遅れてすみません。');
    await expect(page.getByTestId('context-tip')).toContainText('ありがとう');
    await page.getByTestId('apply-context-tip').click();
    await expect(textarea).toHaveValue(/ありがとう/);
    await page.getByTestId('undo-suggest').click();

    // Politeness conversion + Undo
    await textarea.fill('いつも本当にありがとう。これからもよろしくね。');
    await page.getByTestId('tier-formal').click();
    await page.getByTestId('convert-politeness').click();
    await expect(textarea).toHaveValue(/誠にありがとうございます/);
    await page.getByTestId('undo-suggest').click();
    await expect(textarea).toHaveValue('いつも本当にありがとう。これからもよろしくね。');

    // Micro-scene apply + Undo
    await page.getByTestId('phrase-tab-scenes').click();
    await page.getByTestId('apply-scene-oshikatsu').click();
    await expect(textarea).toHaveValue(/元気と勇気をもらっています/);
    await page.getByTestId('undo-suggest').click();

    // 3-question other-praising builder (with low-burden cushion)
    await page.getByTestId('phrase-tab-builder').click();
    await page.getByTestId('builder-occasion').fill('昨日の打ち合わせ');
    await page.getByTestId('builder-highlight').fill('丁寧にフォローして');
    await page.getByTestId('compose-episode-btn').click();
    await expect(textarea).toHaveValue(/昨日の打ち合わせ/);

    // Kintsugi paper + Mizuhiki unboxing ritual + #d= round-trip + 3-sec quick reply
    const beforeCustomUrl = await page.getByTestId('copy-url').getAttribute('data-share-url');
    await page.getByTestId('open-customize').click();
    await expect(page.getByTestId('customize-sheet')).toBeVisible();
    await page.getByTestId('shape-kintsugi').click();
    await page.getByTestId('ritual-mizuhiki').click();
    await page.getByTestId('close-customize').click();

    await expect
      .poll(async () => page.getByTestId('copy-url').getAttribute('data-share-url'))
      .not.toBe(beforeCustomUrl);
    const shareUrl = await page.getByTestId('copy-url').getAttribute('data-share-url');
    expect(shareUrl).toContain('#d=');
    const hash = shareUrl!.slice(shareUrl!.indexOf('#'));

    const page2 = await context.newPage();
    await page2.goto(`/${hash}`);
    await expect(page2.getByTestId('envelope-overlay')).toHaveAttribute('data-envelope-ritual', 'mizuhiki');
    await page2.getByTestId('open-envelope').click();
    await expect(page2.getByTestId('letter-preview')).toHaveAttribute('data-envelope-ritual', 'mizuhiki');
    await expect(page2.getByTestId('letter-preview')).toHaveClass(/letter-card--kintsugi/);

    await page2.getByTestId('reply-quick').click();
    await expect(page2.getByTestId('body-textarea')).toHaveValue(/温かい気持ちになりました/);
    await page2.close();
  });
});
