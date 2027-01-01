import fs from 'node:fs/promises';
import path from 'node:path';
import { optimize } from 'svgo';

async function collectFiles(dir, extFilter) {
  const results = [];
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectFiles(fullPath, extFilter)));
    } else if (extFilter(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(2)} KB`;
}

async function optimizePublicSvgs(rootDir) {
  const publicDir = path.join(rootDir, 'public');
  const svgFiles = await collectFiles(publicDir, (name) => name.toLowerCase().endsWith('.svg'));

  if (svgFiles.length === 0) {
    console.log('No SVG files found in public/.');
    return;
  }

  let totalBefore = 0;
  let totalAfter = 0;

  for (const file of svgFiles) {
    const raw = await fs.readFile(file, 'utf-8');
    const before = Buffer.byteLength(raw, 'utf-8');
    const result = optimize(raw, { path: file, multipass: true });
    const after = Buffer.byteLength(result.data, 'utf-8');

    totalBefore += before;
    totalAfter += after;

    if (result.data !== raw) {
      await fs.writeFile(file, result.data, 'utf-8');
    }

    const rel = path.relative(rootDir, file).replace(/\\/g, '/');
    const saved = before > 0 ? (((before - after) / before) * 100).toFixed(1) : '0.0';
    console.log(`  SVG  ${rel.padEnd(28)} ${formatKb(before).padStart(9)} -> ${formatKb(after).padStart(9)} (-${saved}%)`);
  }

  console.log(
    `Optimized ${svgFiles.length} SVG file(s): ${formatKb(totalBefore)} -> ${formatKb(totalAfter)}`
  );
}

async function reportCompressedAssets(rootDir) {
  const assetsDir = path.join(rootDir, 'dist', 'assets');
  const compressed = await collectFiles(
    assetsDir,
    (name) => name.endsWith('.gz') || name.endsWith('.br')
  );

  if (compressed.length === 0) {
    return;
  }

  compressed.sort();
  console.log('\nCompressed bundle report (dist/assets):');
  for (const file of compressed) {
    const stat = await fs.stat(file);
    const name = path.basename(file);
    console.log(`  ${name.padEnd(42)} ${formatKb(stat.size).padStart(10)}`);
  }
}

async function main() {
  const rootDir = process.cwd();
  await optimizePublicSvgs(rootDir);
  await reportCompressedAssets(rootDir);
}

main().catch((err) => {
  console.error('Asset optimization failed:', err);
  process.exit(1);
});
