import { getFontStack, type LetterState } from './letter';
import {
  KINSOKU_HEAD_CHARS,
  THEME_TOKENS,
  VERTICAL_PUNCT_OFFSET_CHARS,
  VERTICAL_ROTATE_CHARS,
} from './themeTokens';

export type MeasureTextFn = (text: string, font: string) => number;
export interface PositionedLine { text: string; y: number; }
export interface VerticalGlyph { ch: string; x: number; y: number; rotate90: boolean; punctOffset: boolean; }

export interface HorizontalLayoutResult {
  width: number;
  height: number;
  toFont: string;
  toLines: PositionedLine[];
  titleFont: string;
  titleLines: PositionedLine[];
  bodyFont: string;
  bodySize: number;
  bodyLineHeight: number;
  bodyLines: PositionedLine[];
  psFont: string;
  psLines: PositionedLine[];
  fromFont: string;
  fromLines: PositionedLine[];
}

export interface VerticalLayoutResult {
  width: number;
  height: number;
  toFont: string;
  toSize: number;
  toGlyphs: VerticalGlyph[];
  titleFont: string;
  titleSize: number;
  titleGlyphs: VerticalGlyph[];
  bodyFont: string;
  bodySize: number;
  bodyGlyphs: VerticalGlyph[];
  psFont: string;
  psSize: number;
  psGlyphs: VerticalGlyph[];
  fromFont: string;
  fromText: string;
}

const MIN_BODY_SIZE = 22;

function splitGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const seg = new Intl.Segmenter('ja', { granularity: 'grapheme' });
    return Array.from(seg.segment(text), (item) => item.segment);
  }
  return Array.from(text);
}

export function wrapLines(text: string, maxWidth: number, font: string, measure: MeasureTextFn): string[] {
  const lines: string[] = [];
  for (const rawLine of text.split(/\r?\n/)) {
    if (!rawLine) {
      lines.push('');
      continue;
    }
    let current = '';
    for (const ch of splitGraphemes(rawLine)) {
      const candidate = current + ch;
      if (measure(candidate, font) > maxWidth && current) {
        lines.push(current);
        current = ch;
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function positionBlock(lines: string[], startY: number, lineHeight: number): { items: PositionedLine[]; nextY: number } {
  const items = lines.map((text, idx) => ({ text, y: startY + idx * lineHeight }));
  return { items, nextY: startY + lines.length * lineHeight };
}

export function computeHorizontalLayout(
  state: LetterState,
  measure: MeasureTextFn,
  baseHeight: number
): HorizontalLayoutResult {
  const width = THEME_TOKENS.canvasWidth;
  const maxWidth = width - THEME_TOKENS.padX * 2;
  const fromMaxWidth = width - THEME_TOKENS.padX - 220;
  const fontStack = getFontStack(state.style.fontFamily);
  const mult = state.style.lineSpacing === 'relaxed' ? 1.95 : 1.72;
  const baseBodySize = Math.max(MIN_BODY_SIZE, Math.round(state.style.fontSize * 2.0));

  const toText = state.toName || '大切なあなたへ';
  const titleText = state.title || 'ありがとうの手紙';
  const bodyText = state.body || '';
  const psText = state.psText || '';
  const fromText = state.fromName || '心をこめて';

  for (let bodySize = baseBodySize; ; bodySize = Math.max(MIN_BODY_SIZE, bodySize - 2)) {
    const ratio = bodySize / baseBodySize;
    const toSize = Math.max(20, Math.round(32 * ratio));
    const titleSize = Math.max(26, Math.round(44 * ratio));
    const psSize = Math.max(18, Math.round(26 * ratio));
    const fromSize = Math.max(20, Math.round(30 * ratio));
    const bodyLineHeight = Math.round(bodySize * mult);

    const toFont = `700 ${toSize}px ${fontStack}`;
    const titleFont = `700 ${titleSize}px ${fontStack}`;
    const bodyFont = `400 ${bodySize}px ${fontStack}`;
    const psFont = `600 ${psSize}px ${fontStack}`;
    const fromFont = `700 ${fromSize}px ${fontStack}`;

    const toWrapped = wrapLines(toText, maxWidth, toFont, measure);
    const titleWrapped = wrapLines(titleText, maxWidth, titleFont, measure);
    const bodyWrapped = bodyText ? wrapLines(bodyText, maxWidth, bodyFont, measure) : [];
    const psWrapped = psText ? wrapLines(psText, maxWidth, psFont, measure) : [];
    const fromWrapped = wrapLines(fromText, fromMaxWidth, fromFont, measure);

    const toBlock = positionBlock(toWrapped, THEME_TOKENS.padTop + toSize, Math.round(toSize * 1.42));
    const titleBlock = positionBlock(titleWrapped, toBlock.nextY + Math.round(titleSize * 0.45), Math.round(titleSize * 1.38));
    const bodyBlock = positionBlock(bodyWrapped, titleBlock.nextY + Math.round(bodySize * 0.85), bodyLineHeight);
    const psBlock = psWrapped.length
      ? positionBlock(psWrapped, bodyBlock.nextY + Math.round(psSize * 0.8), Math.round(psSize * 1.5))
      : { items: [], nextY: bodyBlock.nextY };

    const fromLineH = Math.round(fromSize * 1.35);
    const neededHeight = psBlock.nextY + Math.max(THEME_TOKENS.padBottom, fromWrapped.length * fromLineH + 104);

    if (neededHeight <= baseHeight || bodySize <= MIN_BODY_SIZE) {
      const height = neededHeight <= baseHeight
        ? baseHeight
        : Math.min(THEME_TOKENS.maxExpandedHeight, Math.ceil(neededHeight));
      const fromStartY = height - 104 - (fromWrapped.length - 1) * fromLineH;
      const fromBlock = positionBlock(fromWrapped, fromStartY, fromLineH);
      return {
        width, height, toFont, toLines: toBlock.items, titleFont, titleLines: titleBlock.items,
        bodyFont, bodySize, bodyLineHeight, bodyLines: bodyBlock.items,
        psFont, psLines: psBlock.items, fromFont, fromLines: fromBlock.items,
      };
    }
  }
}

function makeGlyph(ch: string, x: number, y: number): VerticalGlyph {
  return { ch, x, y, rotate90: VERTICAL_ROTATE_CHARS.has(ch), punctOffset: VERTICAL_PUNCT_OFFSET_CHARS.has(ch) };
}

function layoutVerticalSection(
  text: string, startX: number, topY: number, bottomY: number, step: number, colWidth: number
): { glyphs: VerticalGlyph[]; nextX: number; minX: number } {
  const glyphs: VerticalGlyph[] = [];
  if (!text) return { glyphs, nextX: startX, minX: startX };
  let x = startX;
  let y = topY;
  let minX = startX;

  for (const ch of splitGraphemes(text)) {
    if (ch === '\r') continue;
    if (ch === '\n') { x -= colWidth; y = topY; continue; }
    if (y > bottomY) {
      if (KINSOKU_HEAD_CHARS.has(ch) && y <= bottomY + step * 1.1) {
        glyphs.push(makeGlyph(ch, x, Math.min(y, Math.round(bottomY + step * 0.85))));
        minX = Math.min(minX, x);
        y = bottomY + step * 2;
        continue;
      }
      x -= colWidth;
      y = topY;
    }
    glyphs.push(makeGlyph(ch, x, y));
    minX = Math.min(minX, x);
    y += step;
  }
  return { glyphs, nextX: x - colWidth, minX };
}

export function computeVerticalLayout(state: LetterState, width: number, baseHeight: number): VerticalLayoutResult {
  const fontStack = getFontStack(state.style.fontFamily);
  const colMult = state.style.lineSpacing === 'relaxed' ? 1.85 : 1.55;
  const baseBodySize = Math.max(MIN_BODY_SIZE, Math.round(state.style.fontSize * 1.85));
  const topY = THEME_TOKENS.padTop + 28;
  const bottomY = baseHeight - THEME_TOKENS.padBottom - 20;
  const startX = width - THEME_TOKENS.padX - 24;

  const toText = state.toName || '大切なあなたへ';
  const titleText = state.title || 'ありがとうの手紙';
  const bodyText = state.body || '';
  const psText = state.psText || '';
  const fromText = state.fromName || '心をこめて';

  for (let bodySize = baseBodySize; ; bodySize = Math.max(MIN_BODY_SIZE, bodySize - 2)) {
    const ratio = bodySize / baseBodySize;
    const toSize = Math.max(20, Math.round(30 * ratio));
    const titleSize = Math.max(24, Math.round(40 * ratio));
    const psSize = Math.max(18, Math.round(24 * ratio));
    const fromSize = Math.max(20, Math.round(28 * ratio));

    const toSec = layoutVerticalSection(toText, startX, topY, bottomY, Math.round(toSize * 1.15), Math.round(toSize * 1.45));
    const titleSec = layoutVerticalSection(titleText, toSec.nextX - 8, topY, bottomY, Math.round(titleSize * 1.15), Math.round(titleSize * 1.45));
    const bodySec = layoutVerticalSection(bodyText, titleSec.nextX - 16, topY, bottomY, Math.round(bodySize * 1.16), Math.round(bodySize * colMult));
    const psSec = layoutVerticalSection(psText, bodySec.nextX - 12, topY + 36, bottomY, Math.round(psSize * 1.15), Math.round(psSize * 1.45));

    const minX = Math.min(toSec.minX, titleSec.minX, bodySec.minX, psSec.minX);
    if (minX >= THEME_TOKENS.padX || bodySize <= MIN_BODY_SIZE) {
      return {
        width, height: baseHeight,
        toFont: `700 ${toSize}px ${fontStack}`, toSize, toGlyphs: toSec.glyphs,
        titleFont: `700 ${titleSize}px ${fontStack}`, titleSize, titleGlyphs: titleSec.glyphs,
        bodyFont: `400 ${bodySize}px ${fontStack}`, bodySize, bodyGlyphs: bodySec.glyphs,
        psFont: `600 ${psSize}px ${fontStack}`, psSize, psGlyphs: psSec.glyphs,
        fromFont: `700 ${fromSize}px ${fontStack}`, fromText,
      };
    }
  }
}
