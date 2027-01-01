import { clampLetterState } from '../../core/letterGuards';
import type { LetterState, PaperStyle, RelayEntry, StampInstance } from '../../core/letterTypes';

const MAX_IMPORT_BYTES = 200_000;

export interface ExportedDraftEnvelope {
  version: 1;
  app: 'kokoro-letter';
  exportedAt: string;
  draft: LetterState;
}

export type ImportDraftResult =
  | { ok: true; draft: LetterState }
  | { ok: false; error: string };

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const asStr = (v: unknown, fb = ''): string => (typeof v === 'string' ? v : fb);
const asNum = (v: unknown, fb: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : fb;

function buildSafeStyle(raw: unknown): PaperStyle {
  const s = isRecord(raw) ? raw : {};
  return {
    shape: asStr(s.shape, 'rounded') as PaperStyle['shape'],
    bgColor: asStr(s.bgColor, '#FFF8F6'),
    aspectRatio: asStr(s.aspectRatio, '3:4') as PaperStyle['aspectRatio'],
    fontFamily: asStr(s.fontFamily, 'mincho') as PaperStyle['fontFamily'],
    textColor: asStr(s.textColor, '#352627'),
    fontSize: asNum(s.fontSize, 16),
    textAlign: asStr(s.textAlign, 'left') as PaperStyle['textAlign'],
    writingMode: asStr(s.writingMode, 'horizontal') as PaperStyle['writingMode'],
    frameDecor: asStr(s.frameDecor, 'none') as PaperStyle['frameDecor'],
    envelopeColor: asStr(s.envelopeColor, 'craft') as PaperStyle['envelopeColor'],
    envelopeRitual: asStr(s.envelopeRitual, 'seal') as PaperStyle['envelopeRitual'],
    sealMark: typeof s.sealMark === 'string' ? s.sealMark : undefined,
    lineSpacing: asStr(s.lineSpacing, 'normal') as PaperStyle['lineSpacing'],
  };
}

function buildSafeStamps(raw: unknown): StampInstance[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((e): e is Record<string, unknown> => isRecord(e) && typeof e.stampId === 'string')
    .map((e, i) => ({
      id: asStr(e.id, `imp-${i + 1}`),
      stampId: e.stampId as StampInstance['stampId'],
      x: asNum(e.x, 0.5),
      y: asNum(e.y, 0.5),
      scale: asNum(e.scale, 1),
      rotate: asNum(e.rotate, 0),
    }));
}

function buildSafeRelay(raw: unknown): RelayEntry[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined;
  const list = raw
    .filter(isRecord)
    .map((e) => ({ fromName: asStr(e.fromName, 'ゲスト'), message: asStr(e.message) }))
    .filter((e) => e.message.length > 0);
  return list.length > 0 ? list : undefined;
}

export function parseImportedDraftJson(rawText: string): ImportDraftResult {
  if (!rawText || rawText.trim().length === 0) return { ok: false, error: 'ファイルが空です。' };
  if (rawText.length > MAX_IMPORT_BYTES) return { ok: false, error: 'ファイルサイズが大きすぎます（200KB以下）。' };
  let parsed: unknown;
  try { parsed = JSON.parse(rawText); } catch { return { ok: false, error: 'JSONの形式が正しくありません。' }; }
  if (!isRecord(parsed)) return { ok: false, error: '下書きデータの形式が不正です。' };

  const c = isRecord(parsed.draft) ? parsed.draft : parsed;
  if (typeof c.body !== 'string' && typeof c.title !== 'string' && typeof c.toName !== 'string') {
    return { ok: false, error: 'こころレターの下書き項目（本文・タイトル等）が見つかりません。' };
  }

  return {
    ok: true,
    draft: clampLetterState({
      templateId: asStr(c.templateId, 'custom'),
      recipient: asStr(c.recipient, 'partner') as LetterState['recipient'],
      mood: asStr(c.mood, 'thanks') as LetterState['mood'],
      toName: asStr(c.toName),
      title: asStr(c.title),
      body: asStr(c.body),
      fromName: asStr(c.fromName),
      psText: asStr(c.psText),
      stamp: asStr(c.stamp, '感謝'),
      style: buildSafeStyle(c.style),
      stamps: buildSafeStamps(c.stamps),
      relayEntries: buildSafeRelay(c.relayEntries),
    }),
  };
}

export function exportDraftJson(state: LetterState): void {
  const payload: ExportedDraftEnvelope = {
    version: 1,
    app: 'kokoro-letter',
    exportedAt: new Date().toISOString(),
    draft: clampLetterState(state),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = `kokoro-letter-draft-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    URL.revokeObjectURL(url);
  }
}
