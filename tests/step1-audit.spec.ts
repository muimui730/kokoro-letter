import fs from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.describe('Step 1 Performance, Canvas PNG & WebView Audit', () => {
  test('1. kuromoji dictionary is NOT downloaded on initial load and loads on first textarea interaction', async ({ page }) => {
    const dictUrls: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('/dict/')) dictUrls.push(req.url());
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(dictUrls).toEqual([]);

    const textarea = page.getByTestId('body-textarea');
    await textarea.focus();
    await textarea.fill('いつもありがとうございいます');

    const fixBtn = page.getByTestId('proofread-fix').first();
    await expect(fixBtn).toBeVisible({ timeout: 8000 });
    await fixBtn.click();
    await expect(textarea).toHaveValue('いつもありがとうございます');
    await expect.poll(() => dictUrls.length, { timeout: 8000 }).toBeGreaterThan(0);
  });

  test('2. long body/title/P.S. and vertical writing with kinsoku & brackets export valid high-res PNG without truncation', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(page.getByTestId('body-textarea')).toBeVisible();
    await page.locator('input[maxlength="80"]').fill('とても長いタイトルでも途中で切らずに折り返して表示するテスト用の題名');
    await page.getByTestId('ps-input').fill('追伸：とても長い追伸メッセージでも四十六文字で強制カットされずに綺麗に折り返して表示されます。');
    await page.getByTestId('body-textarea').fill('ありがとうの気持ちを込めて。'.repeat(32));

    const dl1Promise = page.waitForEvent('download');
    await page.getByTestId('save-png').click();
    const dl1 = await dl1Promise;
    const buf1 = await fs.readFile((await dl1.path())!);
    expect(buf1.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    expect(buf1.readUInt32BE(16)).toBe(1080);
    expect(buf1.readUInt32BE(20)).toBeGreaterThanOrEqual(1440);

    await page.getByTestId('open-customize').click();
    await page.getByTestId('sheet-tab-text').click();
    await page.getByTestId('writing-vertical').click();
    await page.getByTestId('close-customize').click();
    await page.getByTestId('body-textarea').fill('これは縦書きテストー「最高」です。\n行頭禁則文字の、句読点も綺麗に配置されます。');

    const dl2Promise = page.waitForEvent('download');
    await page.getByTestId('save-png').click();
    const dl2 = await dl2Promise;
    const buf2 = await fs.readFile((await dl2.path())!);
    expect(buf2.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    expect(buf2.readUInt32BE(16)).toBe(1080);
    expect(buf2.readUInt32BE(20)).toBeGreaterThanOrEqual(1440);
    expect(pageErrors).toEqual([]);
  });

  test('3. copy PNG button handles clipboard write or modal fallback cleanly', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await page.getByTestId('copy-png').click();

    await expect
      .poll(async () => {
        const hasStatus = await page.getByTestId('png-status').isVisible().catch(() => false);
        const hasModal = await page.getByTestId('png-fallback-modal').isVisible().catch(() => false);
        return hasStatus || hasModal;
      })
      .toBe(true);

    expect(pageErrors).toEqual([]);
  });

  test('4. LINE in-app WebView opens long-press PNG fallback modal on save', async ({ browser }) => {
    const webviewCtx = await browser.newContext({
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari Line/14.0.0',
      viewport: { width: 390, height: 844 },
    });
    const page = await webviewCtx.newPage();
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await page.getByTestId('save-png').click();
    await expect(page.getByTestId('png-fallback-modal')).toBeVisible();
    const img = page.getByTestId('png-fallback-img');
    await expect(img).toBeVisible();
    await expect.poll(async () => img.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBe(1080);

    await page.getByTestId('close-png-fallback').click();
    await expect(page.getByTestId('png-fallback-modal')).toHaveCount(0);
    expect(pageErrors).toEqual([]);
    await webviewCtx.close();
  });
});
