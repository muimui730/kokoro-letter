import * as lzModule from 'lz-string';
import { createStateFromTemplate, type LetterState, type StampInstance, type ThemeId } from './letter';
import {
  clampLetterState,
  isEnvelopeColor,
  isEnvelopeRitual,
  isFontFamilyId,
  isFrameDecor,
  isMoodId,
  isPaperShape,
  isThemeId,
  normalizeRecipientId,
} from './letterGuards';
import { isStampId } from './stamps';

const lz: typeof lzModule =
  typeof lzModule.compressToEncodedURIComponent === 'function'
    ? lzModule
    : (lzModule as unknown as { default: typeof lzModule }).default;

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

export function serializeV2Payload(safe: LetterState): CompactPayload {
  return {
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
}

function strOr(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : fallback;
}

function optEnum<T extends string>(val: unknown, fallback: T, check: (v: string) => v is T): T {
  if (typeof val === 'string' && check(val)) return val;
  return fallback;
}

function buildV2Style(sty: (string | number)[]): LetterState['style'] | null {
  const [shape, bgColor, aspectRatio, fontFamily, textColor, fontSize, textAlign, wMode, fDecor, eColor, lSpacing, eRitual] = sty;
  if (typeof shape !== 'string' || !isPaperShape(shape)) return null;
  if (typeof fontFamily !== 'string' || !isFontFamilyId(fontFamily)) return null;

  return {
    shape,
    bgColor: strOr(bgColor, '#FFF8F6'),
    aspectRatio: aspectRatio === '1:1' ? '1:1' : '3:4',
    fontFamily,
    textColor: strOr(textColor, '#352627'),
    fontSize: typeof fontSize === 'number' ? fontSize : 16,
    textAlign: textAlign === 'center' ? 'center' : 'left',
    writingMode: wMode === 'vertical' ? 'vertical' : 'horizontal',
    frameDecor: optEnum(fDecor, 'none', isFrameDecor),
    envelopeColor: optEnum(eColor, 'craft', isEnvelopeColor),
    envelopeRitual: optEnum(eRitual, 'seal', isEnvelopeRitual),
    lineSpacing: lSpacing === 'relaxed' ? 'relaxed' : 'normal',
  };
}

export function deserializeV2Payload(parsed: unknown): LetterState | null {
  const data = parsed as Partial<CompactPayload>;
  if (!data || data.v !== 2 || !Array.isArray(data.sty) || data.sty.length < 7) return null;
  const normRecipient = typeof data.r === 'string' ? normalizeRecipientId(data.r) : null;
  if (!normRecipient || typeof data.m !== 'string' || !isMoodId(data.m)) return null;
  const style = buildV2Style(data.sty);
  if (!style) return null;

  return clampLetterState({
    templateId: strOr(data.tid, 'custom'),
    recipient: normRecipient,
    mood: data.m,
    toName: strOr(data.to),
    title: strOr(data.t),
    body: strOr(data.b),
    fromName: strOr(data.fr),
    psText: strOr(data.ps),
    stamp: strOr(data.st, '感謝'),
    style,
    stamps: parseStamps(data.sps),
  });
}

function parseLegacyFields(parsed: unknown): {
  recipient: NonNullable<ReturnType<typeof normalizeRecipientId>>;
  toName: string;
  title: string;
  body: string;
  fromName: string;
  theme: ThemeId;
  stamp: string;
} | null {
  if (!Array.isArray(parsed) || parsed.length < 7) return null;
  const [recipient, toName, title, body, fromName, theme, stamp] = parsed;
  const normRecipient = typeof recipient === 'string' ? normalizeRecipientId(recipient) : null;
  const allStrings = [toName, title, body, fromName, stamp].every((v) => typeof v === 'string');
  if (!normRecipient || !allStrings || typeof theme !== 'string' || !isThemeId(theme)) return null;
  return {
    recipient: normRecipient,
    toName: toName as string,
    title: title as string,
    body: body as string,
    fromName: fromName as string,
    theme: theme as ThemeId,
    stamp: stamp as string,
  };
}

export function decodeLegacyTokenToState(token: string): LetterState | null {
  if (!token || token.length > 8000) return null;
  try {
    const raw = lz.decompressFromEncodedURIComponent(token);
    if (!raw) return null;
    const fields = parseLegacyFields(JSON.parse(raw));
    if (!fields) return null;
    return createStateFromTemplate({ id: 'legacy', mood: 'thanks', label: 'legacy', ...fields });
  } catch {
    return null;
  }
}
