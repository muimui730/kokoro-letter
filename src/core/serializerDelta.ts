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

const STYLE_STR_KEYS: readonly [keyof PaperStyle, keyof CompactStyleDiff][] = [
  ['shape', 's'],
  ['bgColor', 'bg'],
  ['aspectRatio', 'ar'],
  ['fontFamily', 'ff'],
  ['textColor', 'tc'],
  ['textAlign', 'ta'],
  ['writingMode', 'wm'],
  ['frameDecor', 'fd'],
  ['envelopeColor', 'ec'],
  ['envelopeRitual', 'er'],
  ['lineSpacing', 'ls'],
];

const TEXT_DIFF_KEYS: readonly [keyof Pick<LetterState, 'toName' | 'title' | 'fromName' | 'psText' | 'stamp'>, keyof DeltaDiff][] = [
  ['toName', 'to'],
  ['title', 't'],
  ['fromName', 'fr'],
  ['psText', 'ps'],
  ['stamp', 'st'],
];

function buildStyleDiff(safe: PaperStyle, base: PaperStyle): CompactStyleDiff | undefined {
  const sy: CompactStyleDiff = {};
  for (const [prop, short] of STYLE_STR_KEYS) {
    if (safe[prop] !== base[prop]) {
      (sy as Record<string, string>)[short] = String(safe[prop]);
    }
  }
  if (safe.fontSize !== base.fontSize) sy.fs = safe.fontSize;
  if ((safe.sealMark ?? '') !== (base.sealMark ?? '')) sy.sm = safe.sealMark ?? '';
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
  for (const [prop, short] of TEXT_DIFF_KEYS) {
    if (safe[prop] !== base[prop]) {
      (diff as Record<string, string>)[short] = safe[prop];
    }
  }
  if (safe.body !== base.body) {
    const appendMode = Boolean(base.body && safe.body.startsWith(`${base.body}\n`));
    diff[appendMode ? 'ba' : 'b'] = appendMode ? safe.body.slice(base.body.length + 1) : safe.body;
  }

  const sy = buildStyleDiff(safe.style, base.style);
  if (sy) diff.sy = sy;
  if (safe.stamps.length > 0) diff.sp = encodeStampTuples(safe.stamps);
  if (safe.relayEntries?.length) {
    diff.rl = safe.relayEntries.map((r) => [r.fromName, r.message]);
  }

  return Object.keys(diff).length > 0 ? diff : null;
}

const STYLE_ENUM_VALIDATORS: Record<string, (v: string) => boolean> = {
  s: isPaperShape,
  ff: isFontFamilyId,
  fd: isFrameDecor,
  ec: isEnvelopeColor,
  er: isEnvelopeRitual,
};

function applyValidatedEnums(next: PaperStyle, raw: Record<string, unknown>): boolean {
  const propMap: Record<string, 'shape' | 'fontFamily' | 'frameDecor' | 'envelopeColor' | 'envelopeRitual'> = {
    s: 'shape',
    ff: 'fontFamily',
    fd: 'frameDecor',
    ec: 'envelopeColor',
    er: 'envelopeRitual',
  };
  for (const [key, validator] of Object.entries(STYLE_ENUM_VALIDATORS)) {
    const val = raw[key];
    if (val === undefined) continue;
    if (typeof val !== 'string' || !validator(val)) return false;
    (next as unknown as Record<string, unknown>)[propMap[key]] = val;
  }
  return true;
}

function applyStyleScalars(next: PaperStyle, raw: Record<string, unknown>): void {
  if (typeof raw.bg === 'string') next.bgColor = raw.bg;
  if (typeof raw.tc === 'string') next.textColor = raw.tc;
  if (typeof raw.fs === 'number') next.fontSize = raw.fs;
  if (typeof raw.sm === 'string') next.sealMark = raw.sm || undefined;
}

function applyStyleDiff(base: PaperStyle, sy: unknown): PaperStyle | null {
  if (!sy || typeof sy !== 'object') return base;
  const raw = sy as Record<string, unknown>;
  const next: PaperStyle = { ...base };
  if (!applyValidatedEnums(next, raw)) return null;
  applyStyleScalars(next, raw);
  if (raw.ar === '1:1' || raw.ar === '9:16' || raw.ar === '3:4') next.aspectRatio = raw.ar;
  if (raw.ta === 'center' || raw.ta === 'left') next.textAlign = raw.ta;
  if (raw.wm === 'vertical' || raw.wm === 'horizontal') next.writingMode = raw.wm;
  if (raw.ls === 'relaxed' || raw.ls === 'normal') next.lineSpacing = raw.ls;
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

function decodeRelays(raw: unknown): RelayEntry[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const relays: RelayEntry[] = [];
  for (const entry of raw) {
    if (Array.isArray(entry) && typeof entry[0] === 'string' && typeof entry[1] === 'string') {
      relays.push({ fromName: entry[0], message: entry[1] });
    }
  }
  return relays.length > 0 ? relays : undefined;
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
  for (const [prop, short] of TEXT_DIFF_KEYS) {
    const v = diff[short];
    if (typeof v === 'string') (next as unknown as Record<string, unknown>)[prop] = v;
  }
  if (typeof diff.ba === 'string') next.body = next.body ? `${next.body}\n${diff.ba}` : diff.ba;
  else if (typeof diff.b === 'string') next.body = diff.b;

  const styled = applyStyleDiff(next.style, diff.sy);
  if (!styled) return null;
  next.style = styled;

  const stamps = decodeStampTuples(diff.sp);
  if (!stamps) return null;
  next.stamps = stamps;
  next.relayEntries = decodeRelays(diff.rl);

  return clampLetterState(next);
}
