import fs from 'node:fs/promises';
import { expect, test, type Download, type Page } from '@playwright/test';

const MOBILE_VIEWPORT = { width: 390, height: 844 } as const;
const LINE_IOS_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari Line/14.0.0';
const CLS_ROUTES = ['/', '/birthday', '/partner'] as const;

test.use({ viewport: MOBILE_VIEWPORT });

async function assertNoHorizontalOverflow(page: Page, label: string): Promise<void> {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(metrics.scrollWidth, `${label}: scrollWidth <= innerWidth + 1`).toBeLessThanOrEqual(metrics.innerWidth + 1);
}

test.describe('WebKit & Mobile 390px E2E Compatibility and Strict CLS Audit', () => {
  test('1. envelope unboxing, vertical-rl writing, washi/goldfoil paper & zero horizontal overflow at 390px', async ({ page, context }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(page.getByTestId('letter-preview')).toBeVisible();
    await assertNoHorizontalOverflow(page, 'initial /');

    await page.getByTestId('hero-demo-envelope').click();
    await expect(page.getByTestId('envelope-overlay')).toBeVisible();
    await page.getByTestId('open-envelope').click();
    await expect(page.getByTestId('envelope-overlay')).toHaveCount(0);
    await expect(page.getByTestId('letter-preview')).toBeVisible();

    await page.getByTestId('open-customize').click();
    await expect(page.getByTestId('customize-sheet')).toBeVisible();
    await page.getByTestId('shape-washi').click();
    await expect(page.getByTestId('letter-preview')).toHaveClass(/letter-card--washi/);

    await page.getByTestId('shape-goldfoil').click();
    await expect(page.getByTestId('letter-preview')).toHaveClass(/letter-card--goldfoil/);

    await page.getByTestId('sheet-tab-text').click();
    await page.getByTestId('writing-vertical').click();
    await page.getByTestId('close-customize').click();

    await expect(page.getByTestId('letter-preview')).toHaveAttribute('data-writing-mode', 'vertical');
    const editorWritingMode = await page
      .locator('[data-testid="letter-preview"] .letter-card__content')
      .evaluate((el) => getComputedStyle(el).writingMode);
    expect(editorWritingMode).toBe('vertical-rl');
    await assertNoHorizontalOverflow(page, 'vertical goldfoil editor');

    await expect
      .poll(async () => (await page.getByTestId('copy-url').getAttribute('data-share-url')) ?? '', { timeout: 6000 })
      .toContain('#d=');
    const shareUrl = (await page.getByTestId('copy-url').getAttribute('data-share-url')) ?? '';
    const hash = shareUrl.slice(shareUrl.indexOf('#'));

    const recvPage = await context.newPage();
    recvPage.on('pageerror', (err) => pageErrors.push(err.message));
    await recvPage.goto(`/${hash}`);
    await expect(recvPage.getByTestId('envelope-overlay')).toBeVisible();
    await recvPage.getByTestId('open-envelope').click();

    const recvPreview = recvPage.getByTestId('letter-preview');
    await expect(recvPreview).toBeVisible();
    await expect(recvPreview).toHaveAttribute('data-writing-mode', 'vertical');
    await expect(recvPreview).toHaveClass(/letter-card--goldfoil/);
    const recvWritingMode = await recvPage
      .locator('[data-testid="letter-preview"] .letter-card__content')
      .evaluate((el) => getComputedStyle(el).writingMode);
    expect(recvWritingMode).toBe('vertical-rl');
    await assertNoHorizontalOverflow(recvPage, 'received #d= vertical');

    await recvPage.close();
    expect(pageErrors).toEqual([]);
  });

  test('2. PNG export completes cleanly via download or 1080px fallback modal & LINE iOS WebView modal', async ({ page, browser }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(page.getByTestId('letter-preview')).toBeVisible();

    let downloaded: Download | null = null;
    page.once('download', (dl) => {
      downloaded = dl;
    });

    await page.getByTestId('save-png').click();
    await expect
      .poll(
        async () => {
          if (downloaded) return 'download';
          if (await page.getByTestId('png-fallback-modal').isVisible().catch(() => false)) {
            return 'modal';
          }
          return 'pending';
        },
        { timeout: 15000 }
      )
      .not.toBe('pending');

    if (downloaded !== null) {
      const dl = downloaded as Download;
      expect(dl.suggestedFilename()).toMatch(/\.png$/i);
      const filePath = await dl.path();
      if (filePath) {
        const buf = await fs.readFile(filePath);
        expect(buf.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
        expect(buf.readUInt32BE(16)).toBe(1080);
      }
    } else {
      const img = page.getByTestId('png-fallback-img');
      await expect(img).toBeVisible();
      await expect.poll(async () => img.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBe(1080);
      await page.getByTestId('close-png-fallback').click();
      await expect(page.getByTestId('png-fallback-modal')).toHaveCount(0);
    }

    const webviewCtx = await browser.newContext({ userAgent: LINE_IOS_UA, viewport: MOBILE_VIEWPORT });
    const webviewPage = await webviewCtx.newPage();
    webviewPage.on('pageerror', (err) => pageErrors.push(err.message));

    await webviewPage.goto('/');
    await webviewPage.getByTestId('save-png').click();
    await expect(webviewPage.getByTestId('png-fallback-modal')).toBeVisible();
    const fallbackImg = webviewPage.getByTestId('png-fallback-img');
    await expect(fallbackImg).toBeVisible();
    await expect.poll(async () => fallbackImg.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBe(1080);

    await webviewPage.getByTestId('close-png-fallback').click();
    await expect(webviewPage.getByTestId('png-fallback-modal')).toHaveCount(0);
    await webviewCtx.close();

    expect(pageErrors).toEqual([]);
  });

  test('3. strict mobile 390px CLS === 0.00, zero external requests & zero console errors on /, /birthday, /partner', async ({ browser }) => {
    for (const route of CLS_ROUTES) {
      const context = await browser.newContext({ viewport: MOBILE_VIEWPORT });
      const page = await context.newPage();
      const externalRequests: string[] = [];
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];

      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => pageErrors.push(err.message));
      page.on('request', (req) => {
        const url = req.url();
        if (!url.startsWith('http://127.0.0.1:4179') && !url.startsWith('data:') && !url.startsWith('blob:')) {
          externalRequests.push(url);
        }
      });

      await page.addInitScript(() => {
        const win = window as unknown as { __clsScore: number };
        win.__clsScore = 0;
        const supported = PerformanceObserver.supportedEntryTypes ?? [];
        if (supported.includes('layout-shift')) {
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              const shift = entry as PerformanceEntry & { hadRecentInput?: boolean; value?: number };
              if (!shift.hadRecentInput && typeof shift.value === 'number') {
                win.__clsScore += shift.value;
              }
            }
          }).observe({ type: 'layout-shift', buffered: true });
        }
      });

      await page.goto(route, { waitUntil: 'load' });
      await page.waitForLoadState('networkidle');
      await expect(page.getByTestId('letter-preview')).toBeVisible();
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 250)));
        });
      });

      const cls = await page.evaluate(() => (window as unknown as { __clsScore: number }).__clsScore);
      expect(cls, `${route} CLS`).toBe(0);
      await assertNoHorizontalOverflow(page, route);
      expect(externalRequests, `${route} external requests`).toEqual([]);
      expect(consoleErrors, `${route} console errors`).toEqual([]);
      expect(pageErrors, `${route} page errors`).toEqual([]);

      await context.close();
    }
  });
});
