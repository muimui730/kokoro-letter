import {
  createStateFromTemplate,
  type LetterState,
  type LetterTemplate,
  type MoodId,
  type PaperStyle,
  type RecipientId,
  type RelayEntry,
  type StampInstance,
} from './letter';
import {
  clampLetterState,
  isEnvelopeColor,
  isEnvelopeRitual,
  isFontFamilyId,
  isFrameDecor,
  isMoodId,
  isPaperShape,
  normalizeRecipientId,
} from './letterGuards';
import { isStampId, type StampId } from './stamps';

export interface CompactStyleDiff {
  s?: string;
  bg?: string;
  ar?: string;
  ff?: string;
  tc?: string;
  fs?: number;
  ta?: string;
  wm?: string;
  fd?: string;
  ec?: string;
  er?: string;
  sm?: string;
  ls?: string;
}

export type CompactStampTuple =
  | [string, number, number]
  | [string, number, number, number]
  | [string, number, number, number, number];

export interface DeltaDiff {
  r?: RecipientId;
  m?: MoodId;
  to?: string;
  t?: string;
  b?: string;
  ba?: string;
  fr?: string;
  ps?: string;
  st?: string;
  sy?: CompactStyleDiff;
  sp?: CompactStampTuple[];
  rl?: Array<[string, string]>;
}

function buildStyleDiff(safe: PaperStyle, base: PaperStyle): CompactStyleDiff | undefined {
  const sy: CompactStyleDiff = {};
  if (safe.shape !== base.shape) sy.s = safe.shape;
  if (safe.bgColor !== base.bgColor) sy.bg = safe.bgColor;
  if (safe.aspectRatio !== base.aspectRatio) sy.ar = safe.aspectRatio;
  if (safe.fontFamily !== base.fontFamily) sy.ff = safe.fontFamily;
  if (safe.textColor !== base.textColor) sy.tc = safe.textColor;
  if (safe.fontSize !== base.fontSize) sy.fs = safe.fontSize;
  if (safe.textAlign !== base.textAlign) sy.ta = safe.textAlign;
  if (safe.writingMode !== base.writingMode) sy.wm = safe.writingMode;
  if (safe.frameDecor !== base.frameDecor) sy.fd = safe.frameDecor;
  if (safe.envelopeColor !== base.envelopeColor) sy.ec = safe.envelopeColor;
  if (safe.envelopeRitual !== base.envelopeRitual) sy.er = safe.envelopeRitual;
  if ((safe.sealMark ?? '') !== (base.sealMark ?? '')) sy.sm = safe.sealMark ?? '';
  if (safe.lineSpacing !== base.lineSpacing) sy.ls = safe.lineSpacing;
  return Object.keys(sy).length > 0 ? sy : undefined;
}

function encodeStampTuples(stamps: readonly StampInstance[]): CompactStampTuple[] {
  return stamps.map((s) => {
    const x = Number(s.x.toFixed(3));
    const y = Number(s.y.toFixed(3));
    const scale = Number(s.scale.toFixed(2));
    const rotate = Math.round(s.rotate ?? 0);
    if (scale === 1 && rotate === 0) return [s.stampId, x, y];
    if (rotate === 0) return [s.stampId, x, y, scale];
    return [s.stampId, x, y, scale, rotate];
  });
}

export function buildTemplateDelta(safe: LetterState, baseTemplate: LetterTemplate): DeltaDiff | null {
  const base = clampLetterState(createStateFromTemplate(baseTemplate));
  const diff: DeltaDiff = {};

  if (safe.recipient !== base.recipient) diff.r = safe.recipient;
  if (safe.mood !== base.mood) diff.m = safe.mood;
  if (safe.toName !== base.toName) diff.to = safe.toName;
  if (safe.title !== base.title) diff.t = safe.title;
  if (safe.body !== base.body) {
    if (base.body && safe.body.startsWith(`${base.body}\n`)) {
      diff.ba = safe.body.slice(base.body.length + 1);
    } else {
      diff.b = safe.body;
    }
  }
  if (safe.fromName !== base.fromName) diff.fr = safe.fromName;
  if (safe.psText !== base.psText) diff.ps = safe.psText;
  if (safe.stamp !== base.stamp) diff.st = safe.stamp;

  const sy = buildStyleDiff(safe.style, base.style);
  if (sy) diff.sy = sy;
  if (safe.stamps.length > 0) diff.sp = encodeStampTuples(safe.stamps);
  if (safe.relayEntries?.length) {
    diff.rl = safe.relayEntries.map((r) => [r.fromName, r.message]);
  }

  return Object.keys(diff).length > 0 ? diff : null;
}

function applyStyleDiff(base: PaperStyle, sy: unknown): PaperStyle | null {
  if (!sy || typeof sy !== 'object') return base;
  const raw = sy as Record<string, unknown>;
  const next: PaperStyle = { ...base };

  if (raw.s !== undefined) {
    if (typeof raw.s !== 'string' || !isPaperShape(raw.s)) return null;
    next.shape = raw.s;
  }
  if (raw.bg !== undefined && typeof raw.bg === 'string') next.bgColor = raw.bg;
  if (raw.ar !== undefined) {
    next.aspectRatio = raw.ar === '1:1' ? '1:1' : raw.ar === '9:16' ? '9:16' : '3:4';
  }
  if (raw.ff !== undefined) {
    if (typeof raw.ff !== 'string' || !isFontFamilyId(raw.ff)) return null;
    next.fontFamily = raw.ff;
  }
  if (raw.tc !== undefined && typeof raw.tc === 'string') next.textColor = raw.tc;
  if (raw.fs !== undefined && typeof raw.fs === 'number') next.fontSize = raw.fs;
  if (raw.ta !== undefined) next.textAlign = raw.ta === 'center' ? 'center' : 'left';
  if (raw.wm !== undefined) next.writingMode = raw.wm === 'vertical' ? 'vertical' : 'horizontal';
  if (raw.fd !== undefined) {
    if (typeof raw.fd !== 'string' || !isFrameDecor(raw.fd)) return null;
    next.frameDecor = raw.fd;
  }
  if (raw.ec !== undefined) {
    if (typeof raw.ec !== 'string' || !isEnvelopeColor(raw.ec)) return null;
    next.envelopeColor = raw.ec;
  }
  if (raw.er !== undefined) {
    if (typeof raw.er !== 'string' || !isEnvelopeRitual(raw.er)) return null;
    next.envelopeRitual = raw.er;
  }
  if (typeof raw.sm === 'string') next.sealMark = raw.sm || undefined;
  if (raw.ls !== undefined) next.lineSpacing = raw.ls === 'relaxed' ? 'relaxed' : 'normal';

  return next;
}

function decodeStampTuples(raw: unknown): StampInstance[] | null {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) return null;
  const list: StampInstance[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!Array.isArray(item) || item.length < 3) return null;
    const [stampId, x, y, scale, rotate] = item;
    if (
      typeof stampId !== 'string' ||
      !isStampId(stampId) ||
      typeof x !== 'number' ||
      typeof y !== 'number'
    ) {
      return null;
    }
    list.push({
      id: `s-${i}`,
      stampId: stampId as StampId,
      x,
      y,
      scale: typeof scale === 'number' ? scale : 1,
      rotate: typeof rotate === 'number' ? rotate : 0,
    });
  }
  return list;
}

export function applyTemplateDelta(
  baseTemplate: LetterTemplate,
  diff: Record<string, unknown>
): LetterState | null {
  const next = createStateFromTemplate(baseTemplate);
  next.initialHash = undefined;

  if (diff.r !== undefined) {
    const normR = typeof diff.r === 'string' ? normalizeRecipientId(diff.r) : null;
    if (!normR) return null;
    next.recipient = normR;
  }
  if (diff.m !== undefined) {
    if (typeof diff.m !== 'string' || !isMoodId(diff.m)) return null;
    next.mood = diff.m;
  }
  if (typeof diff.to === 'string') next.toName = diff.to;
  if (typeof diff.t === 'string') next.title = diff.t;
  if (typeof diff.ba === 'string') next.body = next.body ? `${next.body}\n${diff.ba}` : diff.ba;
  else if (typeof diff.b === 'string') next.body = diff.b;
  if (typeof diff.fr === 'string') next.fromName = diff.fr;
  if (typeof diff.ps === 'string') next.psText = diff.ps;
  if (typeof diff.st === 'string') next.stamp = diff.st;

  const styled = applyStyleDiff(next.style, diff.sy);
  if (!styled) return null;
  next.style = styled;

  const stamps = decodeStampTuples(diff.sp);
  if (!stamps) return null;
  next.stamps = stamps;

  if (Array.isArray(diff.rl)) {
    const relays: RelayEntry[] = [];
    for (const entry of diff.rl) {
      if (Array.isArray(entry) && typeof entry[0] === 'string' && typeof entry[1] === 'string') {
        relays.push({ fromName: entry[0], message: entry[1] });
      }
    }
    if (relays.length > 0) next.relayEntries = relays;
  }

  return clampLetterState(next);
}
