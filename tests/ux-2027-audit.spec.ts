import { expect, test, type Page } from '@playwright/test';

const MOBILE_VIEWPORT = { width: 390, height: 844 } as const;

async function ensurePhraseAssistOpen(page: Page): Promise<void> {
  const psTab = page.getByTestId('phrase-tab-ps');
  if (await psTab.isVisible().catch(() => false)) {
    return;
  }
  const toggle = page.locator('summary, button').filter({ hasText: 'ことばアシスト' }).first();
  if (await toggle.isVisible().catch(() => false)) {
    await toggle.click();
  }
  await expect(psTab).toBeVisible();
}

test.describe('2027 UI/UX & Accessibility Playwright Audit', () => {
  test('1. destructive draft reset requires confirm dialog with safe cancel default focus', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    const textarea = page.getByTestId('body-textarea');
    await expect(textarea).toBeVisible();
    const defaultBody = await textarea.inputValue();
    expect(defaultBody.length).toBeGreaterThan(0);

    const editedBody = '編集中の大切な手紙の下書きです。';
    await textarea.fill(editedBody);
    await expect(textarea).toHaveValue(editedBody);

    const resetBtn = page.getByTestId('btn-reset-draft');
    await resetBtn.click();

    const dialog = page.getByTestId('confirm-dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('open', '');

    const cancelBtn = page.getByTestId('confirm-cancel');
    await expect(cancelBtn).toBeFocused();

    await cancelBtn.click();
    await expect(dialog).not.toBeVisible();
    await expect(textarea).toHaveValue(editedBody);

    await resetBtn.click();
    await expect(dialog).toBeVisible();
    await page.getByTestId('confirm-accept').click();
    await expect(dialog).not.toBeVisible();
    await expect(textarea).toHaveValue(defaultBody);

    expect(pageErrors).toEqual([]);
  });

  test('2. contradiction-free proofread status & Apple HIG refine feedback undo flow', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    const textarea = page.getByTestId('body-textarea');
    await expect(textarea).toBeVisible();

    const quietToggle = page.getByTestId('quiet-mode-toggle');
    if (!(await quietToggle.isChecked().catch(() => false))) {
      await quietToggle.click();
    }

    const pressureText = '絶対に今日中に必ず返信してください！';
    await textarea.fill(pressureText);

    const firstFix = page.getByTestId('proofread-fix').first();
    await expect(firstFix).toBeVisible({ timeout: 8000 });

    const badge = page.getByTestId('proofread-status-badge');
    await expect(badge).toContainText('確認ポイント');
    await expect(badge).not.toContainText('ローカル校正OK');

    await ensurePhraseAssistOpen(page);
    const phraseBox = page.locator('.phrase-box').first();
    await expect(phraseBox).not.toContainText('心がほどける整った文面です');

    await firstFix.click();
    await expect(textarea).not.toHaveValue(pressureText);

    const feedbackBar = page.getByTestId('refine-feedback-bar');
    await expect(feedbackBar).toBeVisible();

    await page.getByTestId('feedback-undo-btn').click();
    await expect(textarea).toHaveValue(pressureText);

    expect(pageErrors).toEqual([]);
  });

  test('3. WCAG 2.2 2.5.8 target size >= 24px height on toggles and scene suggest chip', async ({ page }) => {
    await page.goto('/');
    const textarea = page.getByTestId('body-textarea');
    await expect(textarea).toBeVisible();
    await textarea.fill('夜空の星が好き');

    const targets = [
      'quiet-mode-toggle',
      'low-pressure-toggle',
      'share-hashtag-toggle',
      'theme-suggest-chip',
    ] as const;

    for (const testId of targets) {
      const locator = page.getByTestId(testId);
      await expect(locator, `${testId} should be visible`).toBeVisible();
      const hitRect = await locator.evaluate((el) => {
        const hitTarget = el.closest('label') ?? el;
        const rect = hitTarget.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      });
      expect(hitRect.height, `${testId} interactive hit target height >= 24px`).toBeGreaterThanOrEqual(24);
      expect(hitRect.width, `${testId} interactive hit target width >= 24px`).toBeGreaterThanOrEqual(24);
    }
  });

  test('4. mobile 390x844 layout, 0-char hint, CLS === 0, zero external requests & unclipped P.S. tab', async ({ browser }) => {
    const context = await browser.newContext({ viewport: MOBILE_VIEWPORT });
    const page = await context.newPage();
    const externalRequests: string[] = [];
    const pageErrors: string[] = [];

    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('request', (req) => {
      const url = req.url();
      if (url.startsWith('data:') || url.startsWith('blob:')) return;
      try {
        const { hostname } = new URL(url);
        if (hostname !== '127.0.0.1' && hostname !== 'localhost') {
          externalRequests.push(url);
        }
      } catch {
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

    await page.goto('/', { waitUntil: 'load' });
    await page.waitForLoadState('networkidle');
    await expect(page.getByTestId('letter-preview')).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 250)));
      });
    });

    const cls = await page.evaluate(() => (window as unknown as { __clsScore: number }).__clsScore);
    expect(cls, 'mobile CLS').toBe(0);

    const heroDemo = page.getByTestId('hero-demo-envelope');
    await expect(heroDemo).toBeVisible();
    const heroBox = await heroDemo.boundingBox();
    expect(heroBox, 'hero-demo-envelope boundingBox').not.toBeNull();
    expect(heroBox!.height, 'hero-demo-envelope height <= 44').toBeLessThanOrEqual(44);

    const textarea = page.getByTestId('body-textarea');
    await textarea.fill('');
    await expect(page.getByTestId('empty-body-hint')).toBeVisible();

    await ensurePhraseAssistOpen(page);
    const psTab = page.getByTestId('phrase-tab-ps');
    const psBox = await psTab.boundingBox();
    expect(psBox, 'phrase-tab-ps boundingBox').not.toBeNull();
    expect(psBox!.x + psBox!.width, 'phrase-tab-ps right <= 390').toBeLessThanOrEqual(390);
    await psTab.click();
    await expect(psTab).toHaveAttribute('aria-selected', 'true');

    expect(externalRequests, 'zero third-party requests').toEqual([]);
    expect(pageErrors, 'zero page errors').toEqual([]);
    await context.close();
  });
});
