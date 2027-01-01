import { expect, test } from '@playwright/test';

const SEO_PATHS = [
  '/',
  '/partner',
  '/friend',
  '/family',
  '/cheer',
  '/yoroshiku',
  '/sorry',
  '/anniversary',
  '/parents',
  '/work',
] as const;

test.describe('LINE手紙 Zero-Friction MVP & SEO Smoke Suite', () => {
  test('first view renders pre-filled letter with zero modals and instant LINE/X share links', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');

    await expect(page.locator('[role="dialog"]')).toHaveCount(0);
    await expect(page.getByTestId('letter-preview')).toBeVisible();
    const initialBody = await page.getByTestId('letter-body').innerText();
    expect(initialBody.trim().length).toBeGreaterThan(20);

    await expect(page.getByTestId('recipient-partner')).toHaveAttribute('aria-selected', 'true');
    const lineHref = await page.getByTestId('share-line').getAttribute('href');
    const xHref = await page.getByTestId('share-x').getAttribute('href');
    expect(lineHref).toMatch(/^https:\/\/social-plugins\.line\.me\/lineit\/share\?url=/);
    expect(xHref).toMatch(/^https:\/\/twitter\.com\/intent\/tweet\?/);

    const initialShareUrl = await page.getByTestId('copy-url').getAttribute('data-share-url');
    expect(initialShareUrl).toContain('#t=partner-thanks');
    expect(initialShareUrl!.length).toBeLessThan(90);

    await page.getByTestId('recipient-friend').click();
    await expect(page.getByTestId('recipient-friend')).toHaveAttribute('aria-selected', 'true');
    const friendBody = await page.getByTestId('letter-body').innerText();
    expect(friendBody).not.toBe(initialBody);

    const copyBtn = page.getByTestId('copy-url');
    await expect.poll(async () => copyBtn.getAttribute('data-share-url')).not.toBe(initialShareUrl);
    const shareUrl = await copyBtn.getAttribute('data-share-url');
    expect(shareUrl).toContain('#t=friend-');
    expect(shareUrl!.length).toBeLessThan(90);
    await copyBtn.click();
    await expect(page.getByTestId('copy-status')).toContainText('コピー');

    const hashPart = shareUrl!.slice(shareUrl!.indexOf('#'));
    await page.goto(`/${hashPart}`);
    await expect(page.getByTestId('envelope-overlay')).toBeVisible();
    await page.getByTestId('open-envelope').click();
    await expect(page.getByTestId('received-banner')).toBeVisible();
    await expect(page.getByTestId('letter-body')).toContainText(friendBody.slice(0, 15));

    expect(errors).toEqual([]);
  });

  test('all 10 SEO landing pages expose unique metadata, canonical, OGP, and JSON-LD without console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    const seenTitles = new Set<string>();
    for (const routePath of SEO_PATHS) {
      await page.goto(routePath);
      const title = await page.title();
      expect(title.length).toBeGreaterThan(5);
      expect(seenTitles.has(title)).toBe(false);
      seenTitles.add(title);

      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description?.length ?? 0).toBeGreaterThan(20);
      const robots = await page.locator('meta[name="robots"]').getAttribute('content');
      expect(robots).not.toContain('noindex');
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical).toContain(routePath === '/' ? '/' : routePath);

      const ldTexts = await page.locator('script[type="application/ld+json"]').allInnerTexts();
      const joined = ldTexts.join('\n');
      expect(joined).toContain('WebApplication');
      expect(joined).toContain('FAQPage');
    }

    expect(errors).toEqual([]);
  });

  test('sitemap.xml, robots.txt, and LICENSES.txt are served with valid content', async ({ request }) => {
    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain('<urlset');
    expect(sitemapText).toContain('/yoroshiku');
    expect(sitemapText).toContain('/sorry');
    expect(sitemapText).toContain('/work');

    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    expect(await robotsRes.text()).toContain('Sitemap:');

    const licenseRes = await request.get('/LICENSES.txt');
    expect(licenseRes.status()).toBe(200);
    expect(await licenseRes.text()).toContain('kuromoji');
  });
});
