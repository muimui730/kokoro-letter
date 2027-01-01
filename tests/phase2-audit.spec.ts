import fs from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.describe('Phase 2 Comprehensive Quality & Feature Audit', () => {
  test('1. zero-typing instant LINE/X share links within 2 clicks (short #t= URL)', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('mood-cheer').click();
    await expect
      .poll(async () => page.getByTestId('copy-url').getAttribute('data-share-url'))
      .toContain('#t=partner-cheer');
    const shareUrl = await page.getByTestId('copy-url').getAttribute('data-share-url');
    expect(shareUrl!.length).toBeLessThan(90);

    const lineHref = await page.getByTestId('share-line').getAttribute('href');
    const xHref = await page.getByTestId('share-x').getAttribute('href');
    expect(lineHref).toContain('https://social-plugins.line.me/lineit/share?url=');
    expect(decodeURIComponent(lineHref ?? '')).toContain('#t=partner-cheer');
    expect(xHref).toContain('https://x.com/intent/post?');
    expect(decodeURIComponent(xHref ?? '')).toContain('#t=partner-cheer');
  });

  test('2. proofreader detects typo and fixes text on click', async ({ page }) => {
    await page.goto('/');
    const textarea = page.getByTestId('body-textarea');
    await textarea.fill('いつもありがとうございいます');

    const fixBtn = page.getByTestId('proofread-fix').first();
    await expect(fixBtn).toBeVisible({ timeout: 5000 });
    await fixBtn.click();

    await expect(textarea).toHaveValue('いつもありがとうございます');
  });

  test('3. stamp + color round-trip via #d= URL and 3D envelope reveal', async ({ page, context }) => {
    await page.goto('/');
    await page.getByTestId('body-textarea').fill('スタンプと背景色の往復テストです。');
    await expect
      .poll(async () => page.getByTestId('copy-url').getAttribute('data-share-url'))
      .toContain('#d=');
    const beforeCustomUrl = await page.getByTestId('copy-url').getAttribute('data-share-url');

    await page.getByTestId('open-customize').click();
    await expect(page.getByTestId('customize-sheet')).toBeVisible();

    await page.getByTestId('bg-swatch-F2F6FF').click();
    await page.getByTestId('sheet-tab-stamps').click();
    await page.getByTestId('add-stamp-bouquet').click();
    await page.getByTestId('close-customize').click();

    await expect(page.getByTestId('placed-stamp-bouquet')).toBeVisible();
    await expect
      .poll(async () => page.getByTestId('copy-url').getAttribute('data-share-url'))
      .not.toBe(beforeCustomUrl);
    const shareUrl = await page.getByTestId('copy-url').getAttribute('data-share-url');
    expect(shareUrl!.length).toBeLessThan(260);
    const hash = shareUrl!.slice(shareUrl!.indexOf('#'));

    const page2 = await context.newPage();
    await page2.goto(`/${hash}`);
    await expect(page2.getByTestId('envelope-overlay')).toBeVisible();
    await page2.getByTestId('open-envelope').click();

    await expect(page2.getByTestId('received-banner')).toBeVisible();
    await expect(page2.getByTestId('letter-body')).toHaveText('スタンプと背景色の往復テストです。');
    await expect(page2.getByTestId('letter-preview')).toHaveAttribute('data-bg-color', '#F2F6FF');
    await expect(page2.getByTestId('placed-stamp-bouquet')).toBeVisible();
    await page2.close();
  });

  test('4. corrupted #d= URL shows safe recovery UI without crashing', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/#d=broken_payload.deadbeef');
    await expect(page.getByTestId('corrupted-url-view')).toBeVisible();
    await page.getByTestId('recover-new-letter').click();
    await expect(page.getByTestId('letter-preview')).toBeVisible();

    await page.goto('/#t=nonexistent-template-id');
    await expect(page.getByTestId('corrupted-url-view')).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test('5. Canvas PNG export produces valid non-empty PNG file', async ({ page }) => {
    await page.goto('/');
    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('save-png').click();
    const download = await downloadPromise;
    const savedPath = await download.path();
    expect(savedPath).toBeTruthy();
    const buf = await fs.readFile(savedPath!);
    expect(buf.byteLength).toBeGreaterThan(1000);
    expect(buf[0]).toBe(0x89);
    expect(buf[1]).toBe(0x50);
    expect(buf[2]).toBe(0x4e);
    expect(buf[3]).toBe(0x47);
  });

  test('6. mobile 390x844 has zero horizontal overflow, zero pageerror, and zero external requests', async ({ page }) => {
    const pageErrors: string[] = [];
    const externalRequests: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith('http://127.0.0.1:4179') && !url.startsWith('data:') && !url.startsWith('blob:')) {
        externalRequests.push(url);
      }
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.getByTestId('recipient-bestfriend').click();
    await page.getByTestId('open-customize').click();
    await expect(page.getByTestId('customize-sheet')).toBeVisible();
    await page.getByTestId('close-customize').click();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
    expect(pageErrors).toEqual([]);
    expect(externalRequests).toEqual([]);
  });

  test('7. mobile UA uses line.me/R/share direct app link while preserving short URL', async ({ browser }) => {
    const mobileCtx = await browser.newContext({
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
      viewport: { width: 390, height: 844 },
    });
    const page = await mobileCtx.newPage();
    await page.goto('/');
    await expect
      .poll(async () => page.getByTestId('share-line').getAttribute('href'))
      .toContain('https://line.me/R/share?text=');
    const lineHref = await page.getByTestId('share-line').getAttribute('href');
    expect(decodeURIComponent(lineHref ?? '')).toContain('#t=partner-thanks');
    await mobileCtx.close();
  });
});
