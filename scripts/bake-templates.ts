import fs from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { Client } from 'pg';
import { createStateFromTemplate, type LetterTemplate } from '../src/core/letter.ts';
import { serializeLetterState } from '../src/core/serializer.ts';

const TemplateSchema = z.object({
  id: z.string().min(1).max(64),
  recipient: z.enum(['partner', 'friend', 'family', 'bestfriend', 'colleague']),
  mood: z.enum(['thanks', 'care', 'cheer', 'birthday', 'season', 'yoroshiku', 'sorry', 'anniversary']),
  label: z.string().min(1).max(24),
  toName: z.string().min(1).max(60),
  title: z.string().min(1).max(80),
  body: z.string().min(1).max(1200),
  fromName: z.string().min(1).max(60),
  psText: z.string().max(140).optional().default(''),
  theme: z.enum(['sakura', 'washi', 'midnight', 'mint']),
  stamp: z.string().min(1).max(4),
});

const TemplatesListSchema = z.array(TemplateSchema).min(40);
type BakedTemplate = z.infer<typeof TemplateSchema>;

async function loadFromNeon(connectionString: string): Promise<BakedTemplate[]> {
  const client = new Client({
    connectionString,
    connectionTimeoutMillis: 5000,
    statement_timeout: 5000,
    ssl: { rejectUnauthorized: true },
  });
  await client.connect();
  try {
    const result = await client.query<{
      id: string;
      recipient: string;
      mood: string;
      label: string;
      to_name: string;
      title: string;
      body: string;
      from_name: string;
      ps_text: string | null;
      theme: string;
      stamp: string;
    }>(
      'SELECT id, recipient, mood, label, to_name, title, body, from_name, ps_text, theme, stamp FROM letter_templates WHERE is_published = TRUE ORDER BY sort_order ASC, id ASC'
    );
    const rows = result.rows.map((row) => ({
      id: row.id,
      recipient: row.recipient,
      mood: row.mood,
      label: row.label,
      toName: row.to_name,
      title: row.title,
      body: row.body,
      fromName: row.from_name,
      psText: row.ps_text ?? '',
      theme: row.theme,
      stamp: row.stamp,
    }));
    return TemplatesListSchema.parse(rows);
  } finally {
    await client.end();
  }
}

async function loadFromSeed(): Promise<BakedTemplate[]> {
  const seedPath = path.resolve(process.cwd(), 'data/templates.seed.json');
  const raw = await fs.readFile(seedPath, 'utf-8');
  return TemplatesListSchema.parse(JSON.parse(raw));
}

async function syncKuromojiDict(): Promise<number> {
  const srcDir = path.resolve(process.cwd(), 'node_modules/kuromoji/dict');
  const destDir = path.resolve(process.cwd(), 'public/dict');
  await fs.mkdir(destDir, { recursive: true });
  const files = (await fs.readdir(srcDir)).filter((name) => name.endsWith('.dat.gz'));
  let copied = 0;

  for (const file of files) {
    const srcPath = path.join(srcDir, file);
    const destPath = path.join(destDir, file);
    const srcStat = await fs.stat(srcPath);
    const destStat = await fs.stat(destPath).catch(() => null);
    if (!destStat || destStat.size !== srcStat.size) {
      await fs.copyFile(srcPath, destPath);
      copied += 1;
    }
  }
  return copied;
}

function formatCompactJsonLines(items: readonly unknown[]): string {
  return `[\n${items.map((item) => `  ${JSON.stringify(item)}`).join(',\n')}\n]\n`;
}

async function main(): Promise<void> {
  const neonUrl = (process.env.NEON_DEV_READONLY_URL || '').trim();
  const validated = neonUrl ? await loadFromNeon(neonUrl) : await loadFromSeed();

  const baked: LetterTemplate[] = validated.map((tpl) => ({
    ...tpl,
    initialHash: serializeLetterState(createStateFromTemplate(tpl)),
  }));

  const outDir = path.resolve(process.cwd(), 'src/generated');
  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(path.join(outDir, 'templates.baked.json'), formatCompactJsonLines(baked), 'utf-8');

  const dictSynced = await syncKuromojiDict();
  const sourceLabel = neonUrl ? 'Neon DB' : 'data/templates.seed.json';
  console.log(`Baked ${baked.length} validated templates from ${sourceLabel}; synced ${dictSynced} dict files`);
}

main().catch((err) => {
  console.error('Template bake failed:', err);
  process.exit(1);
});
