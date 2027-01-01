import fs from 'node:fs/promises';
import path from 'node:path';

const MAX_HEADER_RULES = 100;
const MAX_LINE_LENGTH = 2000;
const SOURCE_FILES = [
  'src/core/shareUrl.ts',
  'src/features/settings/ReceivedBanner.tsx',
] as const;

const HTTPS_ORIGIN_RE = /https:\/\/([a-zA-Z0-9.-]+)/g;

function isExcludedHost(host: string): boolean {
  const lower = host.toLowerCase();
  return (
    lower === 'www.w3.org' ||
    lower === 'muimui730.github.io' ||
    lower === 'pages.dev' ||
    lower.endsWith('.pages.dev')
  );
}

async function extractRequiredOrigins(rootDir: string): Promise<string[]> {
  const origins = new Set<string>();
  for (const relPath of SOURCE_FILES) {
    const content = await fs.readFile(path.join(rootDir, relPath), 'utf-8');
    for (const match of content.matchAll(HTTPS_ORIGIN_RE)) {
      const host = match[1]?.toLowerCase();
      if (!host || isExcludedHost(host)) continue;
      origins.add(`https://${host}`);
    }
  }
  if (origins.size === 0) {
    throw new Error('No external share/destination https:// origins were extracted from source files.');
  }
  return [...origins].sort();
}

function parseFormActionOrigins(cspValue: string): Set<string> {
  const directives = cspValue.split(';').map((d) => d.trim());
  const formAction = directives.find((d) => d.startsWith('form-action '));
  if (!formAction) {
    throw new Error('Missing "form-action" directive in Content-Security-Policy.');
  }
  const tokens = formAction.split(/\s+/).slice(1);
  return new Set(tokens.map((t) => t.toLowerCase()));
}

function validateHeaderLines(filePath: string, content: string): string {
  const lines = content.split(/\r?\n/);
  let ruleCount = 0;
  let currentPattern = '';
  let rootCsp = '';

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const lineNo = i + 1;
    if (line.length > MAX_LINE_LENGTH) {
      throw new Error(`${filePath}:${lineNo} exceeds ${MAX_LINE_LENGTH} characters (${line.length}).`);
    }
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    if (/^\s/.test(line)) {
      ruleCount += 1;
      if (currentPattern === '/*' && trimmed.toLowerCase().startsWith('content-security-policy:')) {
        rootCsp = trimmed.slice('content-security-policy:'.length).trim();
      }
      continue;
    }

    currentPattern = trimmed;
    const splatCount = (trimmed.match(/\*/g) ?? []).length;
    if (splatCount > 1) {
      throw new Error(`${filePath}:${lineNo} URL pattern "${trimmed}" has ${splatCount} "*" splats (max 1).`);
    }
  }

  if (ruleCount > MAX_HEADER_RULES) {
    throw new Error(`${filePath} has ${ruleCount} header rules (Cloudflare Pages max is ${MAX_HEADER_RULES}).`);
  }
  if (!rootCsp) {
    throw new Error(`${filePath} is missing Content-Security-Policy under "/*" rule.`);
  }
  return rootCsp;
}

async function verifyHeadersFile(filePath: string, requiredOrigins: readonly string[]): Promise<void> {
  const content = await fs.readFile(filePath, 'utf-8');
  const rootCsp = validateHeaderLines(filePath, content);
  const allowed = parseFormActionOrigins(rootCsp);
  const missing = requiredOrigins.filter((origin) => !allowed.has(origin));
  if (missing.length > 0) {
    throw new Error(
      `${filePath} form-action is missing required external origin(s): ${missing.join(', ')}`
    );
  }
}

async function fileExists(targetPath: string): Promise<boolean> {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function verifyWranglerConfig(rootDir: string): Promise<void> {
  const wranglerPath = path.join(rootDir, 'wrangler.toml');
  if (!(await fileExists(wranglerPath))) {
    throw new Error('Missing wrangler.toml at repository root.');
  }
  const content = await fs.readFile(wranglerPath, 'utf-8');
  if (!/^\s*name\s*=\s*"[^"]+"/m.test(content)) {
    throw new Error('wrangler.toml must define a non-empty `name = "..."`.');
  }
  if (!/^\s*pages_build_output_dir\s*=\s*"\.\/dist"/m.test(content)) {
    throw new Error('wrangler.toml must define `pages_build_output_dir = "./dist"`.');
  }
  if (!/^\s*compatibility_date\s*=\s*"\d{4}-\d{2}-\d{2}"/m.test(content)) {
    throw new Error('wrangler.toml must define `compatibility_date = "YYYY-MM-DD"`.');
  }
}

async function main(): Promise<void> {
  const rootDir = process.cwd();
  const requiredOrigins = await extractRequiredOrigins(rootDir);

  const headerTargets = [path.join(rootDir, 'public', '_headers')];
  const distHeaders = path.join(rootDir, 'dist', '_headers');
  if (await fileExists(distHeaders)) {
    headerTargets.push(distHeaders);
  }

  for (const target of headerTargets) {
    await verifyHeadersFile(target, requiredOrigins);
  }
  await verifyWranglerConfig(rootDir);

  console.log(
    `CSP & Cloudflare Pages sync verified (${headerTargets.length} _headers file(s), origins: ${requiredOrigins.join(', ')}).`
  );
}

main().catch((err) => {
  console.error('CSP sync verification failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
