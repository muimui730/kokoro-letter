import * as lzModule from 'lz-string';
import {
  clampLetterState,
  createStateFromTemplate,
  isEnvelopeColor,
  isEnvelopeRitual,
  isFontFamilyId,
  isFrameDecor,
  isMoodId,
  isPaperShape,
  isThemeId,
  normalizeRecipientId,
  type LetterState,
  type LetterTemplate,
  type StampInstance,
  type ThemeId,
} from './letter';
import { applyTemplateDelta, buildTemplateDelta } from './serializerDelta';
import { isStampId } from './stamps';

const lz: typeof lzModule =
  typeof lzModule.compressToEncodedURIComponent === 'function'
    ? lzModule
    : (lzModule as unknown as { default: typeof lzModule }).default;

export const URL_MAX_RECOMMENDED_LENGTH = 2000;

interface CompactPayload {
  v: 2;
  tid: string;
  r: string;
  m: string;
  to: string;
  t: string;
  b: string;
  fr: string;
  ps?: string;
  st: string;
  sty: (string | number)[];
  sps: (string | number)[][];
}

export type DeserializeResult =
  | { ok: true; state: LetterState }
  | { ok: false; reason: string };

export function fnv1a32Hex(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function serializeLetterState(
  state: LetterState,
  templates?: readonly LetterTemplate[]
): string {
  const safe = clampLetterState(state);
  const baseTpl = templates?.find((item) => item.id === safe.templateId);
  if (baseTpl) {
    const diff = buildTemplateDelta(safe, baseTpl);
    if (diff === null) {
      return `t:${baseTpl.id}`;
    }
    const deltaCompressed = lz.compressToEncodedURIComponent(
      JSON.stringify([3, baseTpl.id, diff])
    );
    return `${deltaCompressed}.${fnv1a32Hex(deltaCompressed)}`;
  }

  const compact: CompactPayload = {
    v: 2,
    tid: safe.templateId,
    r: safe.recipient,
    m: safe.mood,
    to: safe.toName,
    t: safe.title,
    b: safe.body,
    fr: safe.fromName,
    ps: safe.psText,
    st: safe.stamp,
    sty: [
      safe.style.shape,
      safe.style.bgColor,
      safe.style.aspectRatio,
      safe.style.fontFamily,
      safe.style.textColor,
      safe.style.fontSize,
      safe.style.textAlign,
      safe.style.writingMode,
      safe.style.frameDecor,
      safe.style.envelopeColor,
      safe.style.lineSpacing,
      safe.style.envelopeRitual,
    ],
    sps: safe.stamps.map((s) => [
      s.id,
      s.stampId,
      Number(s.x.toFixed(3)),
      Number(s.y.toFixed(3)),
      Number(s.scale.toFixed(2)),
      Math.round(s.rotate ?? 0),
    ]),
  };
  const compressed = lz.compressToEncodedURIComponent(JSON.stringify(compact));
  return `${compressed}.${fnv1a32Hex(compressed)}`;
}

export function resolveTemplateToken(
  templateId: string,
  templates: readonly LetterTemplate[]
): DeserializeResult {
  const found = templates.find((item) => item.id === templateId);
  if (!found) {
    return { ok: false, reason: 'unknown_template' };
  }
  return { ok: true, state: createStateFromTemplate(found) };
}

function parseStamps(raw: unknown): StampInstance[] {
  if (!Array.isArray(raw)) return [];
  const list: StampInstance[] = [];
  for (const item of raw) {
    if (!Array.isArray(item) || item.length < 5) continue;
    const [id, stampId, x, y, scale, rotate] = item;
    if (
      typeof id === 'string' &&
      typeof stampId === 'string' &&
      isStampId(stampId) &&
      typeof x === 'number' &&
      typeof y === 'number' &&
      typeof scale === 'number'
    ) {
      list.push({ id, stampId, x, y, scale, rotate: typeof rotate === 'number' ? rotate : 0 });
    }
  }
  return list;
}

export function deserializeLetterState(
  payload: string,
  templates?: readonly LetterTemplate[]
): DeserializeResult {
  if (!payload || payload.length > 12000) return { ok: false, reason: 'empty_or_too_long' };
  const dotIdx = payload.lastIndexOf('.');
  if (dotIdx <= 0 || dotIdx === payload.length - 1) return { ok: false, reason: 'missing_checksum' };

  const compressed = payload.slice(0, dotIdx);
  const checksum = payload.slice(dotIdx + 1);
  if (fnv1a32Hex(compressed) !== checksum) return { ok: false, reason: 'checksum_mismatch' };

  try {
    const raw = lz.decompressFromEncodedURIComponent(compressed);
    if (!raw) return { ok: false, reason: 'decompress_failed' };
    const parsed: unknown = JSON.parse(raw);

    if (
      Array.isArray(parsed) &&
      parsed[0] === 3 &&
      typeof parsed[1] === 'string' &&
      typeof parsed[2] === 'object' &&
      parsed[2] !== null
    ) {
      const baseTpl = templates?.find((item) => item.id === parsed[1]);
      if (!baseTpl) return { ok: false, reason: 'unknown_template' };
      const restoredDelta = applyTemplateDelta(baseTpl, parsed[2] as Record<string, unknown>);
      return restoredDelta
        ? { ok: true, state: restoredDelta }
        : { ok: false, reason: 'invalid_enum' };
    }

    const data = parsed as Partial<CompactPayload>;
    if (!data || data.v !== 2 || !Array.isArray(data.sty) || data.sty.length < 7) {
      return { ok: false, reason: 'invalid_shape' };
    }
    const [shape, bgColor, aspectRatio, fontFamily, textColor, fontSize, textAlign, wMode, fDecor, eColor, lSpacing, eRitual] =
      data.sty;
    const normRecipient = typeof data.r === 'string' ? normalizeRecipientId(data.r) : null;
    if (
      !normRecipient || typeof data.m !== 'string' || !isMoodId(data.m) ||
      typeof shape !== 'string' || !isPaperShape(shape) ||
      typeof fontFamily !== 'string' || !isFontFamilyId(fontFamily)
    ) {
      return { ok: false, reason: 'invalid_enum' };
    }

    const restored = clampLetterState({
      templateId: typeof data.tid === 'string' ? data.tid : 'custom',
      recipient: normRecipient,
      mood: data.m,
      toName: typeof data.to === 'string' ? data.to : '',
      title: typeof data.t === 'string' ? data.t : '',
      body: typeof data.b === 'string' ? data.b : '',
      fromName: typeof data.fr === 'string' ? data.fr : '',
      psText: typeof data.ps === 'string' ? data.ps : '',
      stamp: typeof data.st === 'string' ? data.st : '感謝',
      style: {
        shape,
        bgColor: typeof bgColor === 'string' ? bgColor : '#FFF8F6',
        aspectRatio: aspectRatio === '1:1' ? '1:1' : '3:4',
        fontFamily,
        textColor: typeof textColor === 'string' ? textColor : '#352627',
        fontSize: typeof fontSize === 'number' ? fontSize : 16,
        textAlign: textAlign === 'center' ? 'center' : 'left',
        writingMode: wMode === 'vertical' ? 'vertical' : 'horizontal',
        frameDecor: typeof fDecor === 'string' && isFrameDecor(fDecor) ? fDecor : 'none',
        envelopeColor: typeof eColor === 'string' && isEnvelopeColor(eColor) ? eColor : 'craft',
        envelopeRitual: typeof eRitual === 'string' && isEnvelopeRitual(eRitual) ? eRitual : 'seal',
        lineSpacing: lSpacing === 'relaxed' ? 'relaxed' : 'normal',
      },
      stamps: parseStamps(data.sps),
    });
    return { ok: true, state: restored };
  } catch {
    return { ok: false, reason: 'parse_error' };
  }
}

export function decodeLegacyTokenToState(token: string): LetterState | null {
  if (!token || token.length > 8000) return null;
  try {
    const raw = lz.decompressFromEncodedURIComponent(token);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length < 7) return null;
    const [recipient, toName, title, body, fromName, theme, stamp] = parsed;
    const normRecipient = typeof recipient === 'string' ? normalizeRecipientId(recipient) : null;
    if (
      !normRecipient || typeof toName !== 'string' || typeof title !== 'string' ||
      typeof body !== 'string' || typeof fromName !== 'string' ||
      typeof theme !== 'string' || !isThemeId(theme) || typeof stamp !== 'string'
    ) {
      return null;
    }
    return createStateFromTemplate({
      id: 'legacy',
      recipient: normRecipient,
      mood: 'thanks',
      label: 'legacy',
      toName,
      title,
      body,
      fromName,
      theme: theme as ThemeId,
      stamp,
    });
  } catch {
    return null;
  }
}
