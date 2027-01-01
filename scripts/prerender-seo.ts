import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import App from '../src/App.tsx';
import { findTemplateByRecipientAndMood, type LetterTemplate } from '../src/core/letter.ts';
import { getOgpImagePath, SEO_ROUTES, type SeoRouteMeta } from '../src/core/seoRoutes.ts';
import { SeoFaqSection } from '../src/features/seo/SeoFaqSection.tsx';
import bakedTemplates from '../src/generated/templates.baked.json' with { type: 'json' };
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildWebAppJsonLd,
  getRouteExtra,
} from './seo-jsonld.ts';

interface SitemapCacheEntry {
  hash: string;
  lastmod: string;
}

type SitemapCache = Record<string, SitemapCacheEntry>;

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function serializeSafeJson(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function resolvePublicSiteUrl(siteUrl: string, basePath: string): string {
  const cleanSite = siteUrl.replace(/\/$/, '');
  const cleanBase = basePath.replace(/\/$/, '');
  if (!cleanBase || cleanSite.endsWith(cleanBase)) return cleanSite;
  return `${cleanSite}${cleanBase}`;
}

function buildSeoHead(route: SeoRouteMeta, siteUrl: string, basePath: string, gscToken: string): string {
  const publicBase = resolvePublicSiteUrl(siteUrl, basePath);
  const canonicalUrl = `${publicBase}${route.path === '/' ? '/' : route.path}`;
  const ogRelPath = (route.ogpImage ?? getOgpImagePath(route.path)).replace(/^\/+/, '');
  const ogImageUrl = `${publicBase}/${ogRelPath}`;
  const description = getRouteExtra(route).description;

  const lines = [
    `<title>${escapeHtml(route.title)}</title>`,
    `<meta name="description" content="${escapeAttr(description)}" />`,
    `<meta name="robots" content="index, follow" />`,
    `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="こころレター" />`,
    `<meta property="og:title" content="${escapeAttr(route.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(description)}" />`,
    `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeAttr(ogImageUrl)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:locale" content="ja_JP" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttr(route.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(ogImageUrl)}" />`,
  ];

  if (gscToken) {
    lines.push(`<meta name="google-site-verification" content="${escapeAttr(gscToken)}" />`);
  }

  lines.push(`<script type="application/ld+json">${serializeSafeJson(buildWebAppJsonLd(route, publicBase))}</script>`);
  lines.push(`<script type="application/ld+json">${serializeSafeJson(buildFaqJsonLd(route))}</script>`);
  lines.push(`<script type="application/ld+json">${serializeSafeJson(buildBreadcrumbJsonLd(route, publicBase))}</script>`);
  return lines.join('\n    ');
}

function sha256(content: string): string {
  return crypto.createHash('sha256').update(content, 'utf-8').digest('hex');
}

async function readSitemapCache(cachePath: string): Promise<SitemapCache> {
  try {
    const raw = await fs.readFile(cachePath, 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as SitemapCache) : {};
  } catch {
    return {};
  }
}

function buildSitemapXml(siteUrl: string, lastmodByPath: Record<string, string>, fallbackDate: string): string {
  const entries = SEO_ROUTES.map((route) => {
    const loc = `${siteUrl}${route.path === '/' ? '/' : route.path}`;
    const priority = route.path === '/' ? '1.0' : '0.9';
    const lastmod = lastmodByPath[route.path] ?? fallbackDate;
    return `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

function buildRobotsTxt(siteUrl: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
}

async function writeCompressedVariants(filePath: string, buf: Buffer): Promise<void> {
  await fs.writeFile(filePath, buf);
  await fs.writeFile(`${filePath}.br`, zlib.brotliCompressSync(buf));
  await fs.writeFile(`${filePath}.gz`, zlib.gzipSync(buf, { level: 9 }));
}

async function ensureCompressedAssets(distDir: string): Promise<void> {
  const assetsDir = path.join(distDir, 'assets');
  const entries = await fs.readdir(assetsDir);
  for (const name of entries) {
    if (!/\.(js|css)$/i.test(name)) continue;
    const full = path.join(assetsDir, name);
    const buf = await fs.readFile(full);
    await fs.writeFile(`${full}.gz`, zlib.gzipSync(buf, { level: 9 }));
    const hasBr = await fs.access(`${full}.br`).then(() => true).catch(() => false);
    if (!hasBr) {
      await fs.writeFile(`${full}.br`, zlib.brotliCompressSync(buf));
    }
  }
}

async function main(): Promise<void> {
  const distDir = path.resolve(process.cwd(), 'dist');
  const cachePath = path.resolve(process.cwd(), 'scripts/.sitemap-cache.json');
  const template = await fs.readFile(path.join(distDir, 'index.html'), 'utf-8');
  if (!template.includes('<!--SEO_HEAD-->')) {
    throw new Error('dist/index.html is already prerendered. Run `vite build` first.');
  }
  const catalog = bakedTemplates as LetterTemplate[];

  const rawOrigin =
    process.env.VITE_SITE_URL ||
    process.env.VITE_SITE_ORIGIN ||
    'https://muimui730.github.io/kokoro-letter';
  const basePath = (process.env.VITE_BASE_PATH || '/').replace(/\/$/, '');
  const siteUrl = resolvePublicSiteUrl(rawOrigin, basePath);
  const gscToken = (process.env.VITE_GSC_VERIFICATION || '').trim();
  const today = new Date().toISOString().slice(0, 10);

  const prevCache = await readSitemapCache(cachePath);
  const nextCache: SitemapCache = {};
  const lastmodByPath: Record<string, string> = {};
  let changedCount = 0;
  let rootFullHtml = '';

  for (const route of SEO_ROUTES) {
    const initialTpl = findTemplateByRecipientAndMood(catalog, route.defaultRecipient, route.defaultMood);
    const appHtml = renderToString(createElement(App, { initialRoute: route, initialTemplate: initialTpl }));
    const footerHtml = renderToString(
      createElement(SeoFaqSection, {
        route,
        allRoutes: SEO_ROUTES,
        faqs: getRouteExtra(route).faqs,
        basePath,
      })
    );
    const seoHead = buildSeoHead(route, siteUrl, basePath, gscToken);
    const routeScript = `<script id="k-route" type="application/json">${serializeSafeJson({ route, template: initialTpl })}</script>`;
    let fullHtml = template
      .replace('<!--SEO_HEAD-->', seoHead)
      .replace('<!--SSR_OUTLET-->', appHtml)
      .replace('<!--SEO_FOOTER-->', footerHtml)
      .replace('<!--ROUTE_DATA-->', routeScript);

    if (basePath) {
      fullHtml = fullHtml
        .replace('href="/favicon.svg"', `href="${escapeAttr(`${basePath}/favicon.svg`)}"`)
        .replace('href="/manifest.webmanifest"', `href="${escapeAttr(`${basePath}/manifest.webmanifest`)}"`);
    }

    const contentHash = sha256(`${seoHead}\n${appHtml}\n${footerHtml}`);
    const prev = prevCache[route.path];
    const lastmod = prev && prev.hash === contentHash ? prev.lastmod : today;
    if (!prev || prev.hash !== contentHash) changedCount += 1;
    nextCache[route.path] = { hash: contentHash, lastmod };
    lastmodByPath[route.path] = lastmod;

    const outPath =
      route.path === '/' ? path.join(distDir, 'index.html') : path.join(distDir, route.path.slice(1), 'index.html');

    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await writeCompressedVariants(outPath, Buffer.from(fullHtml, 'utf-8'));

    if (route.path === '/') {
      rootFullHtml = fullHtml;
    } else {
      await writeCompressedVariants(path.join(distDir, `${route.path.slice(1)}.html`), Buffer.from(fullHtml, 'utf-8'));
    }
  }

  if (rootFullHtml) {
    await writeCompressedVariants(path.join(distDir, '404.html'), Buffer.from(rootFullHtml, 'utf-8'));
  }

  await fs.writeFile(cachePath, `${JSON.stringify(nextCache, null, 2)}\n`, 'utf-8');
  await writeCompressedVariants(
    path.join(distDir, 'sitemap.xml'),
    Buffer.from(buildSitemapXml(siteUrl, lastmodByPath, today), 'utf-8')
  );
  await writeCompressedVariants(path.join(distDir, 'robots.txt'), Buffer.from(buildRobotsTxt(siteUrl), 'utf-8'));
  await ensureCompressedAssets(distDir);

  console.log(
    `Prerendered ${SEO_ROUTES.length} SEO routes (${changedCount} updated in sitemap cache) for ${siteUrl}`
  );
}

main().catch((err) => {
  console.error('SEO prerender failed:', err);
  process.exit(1);
});
