import fs from 'node:fs/promises';
import path from 'node:path';

const MAX_INITIAL_JS_GZIP_BYTES = 72 * 1024;
const MAX_SOURCE_LOC = 300;
const FORBIDDEN_PATTERNS = ['NEON_DEV_READONLY_URL', 'postgres://', 'postgresql://'];
const TEXT_EXT_RE = /\.(html|js|css|json|xml|txt|svg)$/i;
const SOURCE_EXT_RE = /\.(ts|tsx|css)$/i;

async function collectFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectFiles(fullPath)));
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

async function verifyBundleSize(distDir: string): Promise<void> {
  const assetsDir = path.join(distDir, 'assets');
  const assetFiles = await fs.readdir(assetsDir);
  const mainJs = assetFiles.find((f) => /^index-.*\.js$/.test(f));
  const mainGz = assetFiles.find((f) => /^index-.*\.js\.gz$/.test(f));
  const mainBr = assetFiles.find((f) => /^index-.*\.js\.br$/.test(f));

  if (!mainJs || !mainGz || !mainBr) {
    throw new Error('Missing main index bundle or .gz/.br compressed artifacts in dist/assets/');
  }

  const [rawStat, gzStat, brStat] = await Promise.all([
    fs.stat(path.join(assetsDir, mainJs)),
    fs.stat(path.join(assetsDir, mainGz)),
    fs.stat(path.join(assetsDir, mainBr)),
  ]);

  console.log(
    `Main chunk ${mainJs}: raw=${(rawStat.size / 1024).toFixed(2)}KB | gzip=${(gzStat.size / 1024).toFixed(2)}KB | br=${(brStat.size / 1024).toFixed(2)}KB`
  );

  if (gzStat.size > MAX_INITIAL_JS_GZIP_BYTES) {
    throw new Error(
      `Initial JS gzip size ${gzStat.size} bytes exceeds limit ${MAX_INITIAL_JS_GZIP_BYTES} bytes (72KB)`
    );
  }
}

async function verifySourceLocLimits(rootDir: string): Promise<void> {
  const dirs = ['src', 'scripts'].map((d) => path.join(rootDir, d));
  const violations: string[] = [];
  for (const dir of dirs) {
    const files = await collectFiles(dir);
    for (const file of files) {
      if (!SOURCE_EXT_RE.test(file)) continue;
      const content = await fs.readFile(file, 'utf-8');
      const loc = content.length === 0 ? 0 : content.replace(/\r?\n$/, '').split(/\r?\n/).length;
      if (loc > MAX_SOURCE_LOC) {
        violations.push(`${path.relative(rootDir, file)} (${loc} LOC > ${MAX_SOURCE_LOC})`);
      }
    }
  }
  if (violations.length > 0) {
    throw new Error(`Source LOC limit exceeded:\n- ${violations.join('\n- ')}`);
  }
}

async function verifyRequiredOutputs(distDir: string): Promise<void> {
  const required = [
    'index.html',
    'partner/index.html',
    'friend/index.html',
    'family/index.html',
    'cheer/index.html',
    'yoroshiku/index.html',
    'sorry/index.html',
    'anniversary/index.html',
    'parents/index.html',
    'work/index.html',
    'birthday/index.html',
    'soubetsu/index.html',
    'uchiiwai/index.html',
    'oshikatsu/index.html',
    'mother/index.html',
    'father/index.html',
    'keiro/index.html',
    'sotsugyo/index.html',
    'nengajo/index.html',
    'omimai/index.html',
    'sitemap.xml',
    'robots.txt',
    'ogp.png',
    'ogp/birthday.png',
    'ogp/omimai.png',
    'manifest.webmanifest',
    'sw.js',
    'LICENSES.txt',
    '_headers',
    'dict/base.dat.gz',
  ];

  for (const rel of required) {
    const full = path.join(distDir, rel);
    await fs.access(full);
  }
}

async function scanSecrets(files: readonly string[]): Promise<void> {
  for (const file of files) {
    if (!TEXT_EXT_RE.test(file)) continue;
    const content = await fs.readFile(file, 'utf-8');
    for (const needle of FORBIDDEN_PATTERNS) {
      if (content.includes(needle)) {
        throw new Error(`Forbidden secret/DB pattern "${needle}" leaked into ${file}`);
      }
    }
  }
}

async function main(): Promise<void> {
  const rootDir = process.cwd();
  const distDir = path.resolve(rootDir, 'dist');
  const allFiles = await collectFiles(distDir);
  await verifySourceLocLimits(rootDir);
  await verifyRequiredOutputs(distDir);
  await verifyBundleSize(distDir);
  await scanSecrets(allFiles);
  console.log(`Verified ${allFiles.length} dist files: 0 secret leaks, all SEO/OGP outputs present.`);
}

main().catch((err) => {
  console.error('Build verification failed:', err);
  process.exit(1);
});
