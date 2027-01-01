import {
  computeHorizontalLayout,
  computeVerticalLayout,
  type MeasureTextFn,
  type VerticalGlyph,
} from '../../core/canvasLayout';
import { getFontStack, type LetterState } from '../../core/letter';
import { THEME_TOKENS } from '../../core/themeTokens';
import {
  drawCanvasStamps,
  drawSealStamp,
  drawShapeDecorations,
  type Canvas2DContext,
} from './canvasDecor';

export type { Canvas2DContext };

function makeMeasureFn(ctx: Canvas2DContext): MeasureTextFn {
  return (text: string, font: string): number => {
    ctx.font = font;
    return ctx.measureText(text).width;
  };
}

function getBaseHeight(state: LetterState): number {
  if (state.style.aspectRatio === '1:1') return THEME_TOKENS.squareHeight;
  if (state.style.aspectRatio === '9:16') return THEME_TOKENS.storyHeight;
  return THEME_TOKENS.portraitHeight;
}

export function computeCanvasDimensions(
  state: LetterState,
  ctx: Canvas2DContext
): { width: number; height: number } {
  const baseHeight = getBaseHeight(state);
  if (state.style.writingMode === 'vertical') {
    return { width: THEME_TOKENS.canvasWidth, height: baseHeight };
  }
  const layout = computeHorizontalLayout(state, makeMeasureFn(ctx), baseHeight);
  return { width: layout.width, height: layout.height };
}

function drawVerticalGlyphs(
  ctx: Canvas2DContext,
  glyphs: readonly VerticalGlyph[],
  font: string,
  size: number,
  alpha: number
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const g of glyphs) {
    if (g.rotate90) {
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(Math.PI / 2);
      ctx.fillText(g.ch, 0, 0);
      ctx.restore();
    } else if (g.punctOffset) {
      ctx.fillText(g.ch, g.x + size * 0.32, g.y - size * 0.32);
    } else {
      ctx.fillText(g.ch, g.x, g.y);
    }
  }
  ctx.restore();
}

export function drawLetterToContext(
  ctx: Canvas2DContext,
  state: LetterState,
  width: number,
  height: number
): void {
  const fontStack = getFontStack(state.style.fontFamily);
  ctx.fillStyle = state.style.bgColor;
  ctx.fillRect(0, 0, width, height);

  if (state.style.writingMode === 'vertical') {
    const layout = computeVerticalLayout(state, width, height);
    drawShapeDecorations(ctx, state, width, height);
    ctx.fillStyle = state.style.textColor;
    drawVerticalGlyphs(ctx, layout.toGlyphs, layout.toFont, layout.toSize, 0.78);
    drawVerticalGlyphs(ctx, layout.titleGlyphs, layout.titleFont, layout.titleSize, 1);
    drawVerticalGlyphs(ctx, layout.bodyGlyphs, layout.bodyFont, layout.bodySize, 1);
    drawVerticalGlyphs(ctx, layout.psGlyphs, layout.psFont, layout.psSize, 0.86);
    drawCanvasStamps(ctx, state, width, height);

    ctx.save();
    ctx.fillStyle = state.style.textColor;
    ctx.textAlign = 'right';
    ctx.globalAlpha = 0.85;
    ctx.font = layout.fromFont;
    ctx.fillText(layout.fromText, width - 210, height - 104);
    ctx.restore();
  } else {
    const layout = computeHorizontalLayout(state, makeMeasureFn(ctx), getBaseHeight(state));
    drawShapeDecorations(
      ctx,
      state,
      width,
      height,
      layout.bodyLines.map((line) => line.y)
    );

    const textX = state.style.textAlign === 'center' ? width / 2 : THEME_TOKENS.padX;
    ctx.fillStyle = state.style.textColor;
    ctx.textAlign = state.style.textAlign;

    ctx.globalAlpha = 0.78;
    ctx.font = layout.toFont;
    for (const line of layout.toLines) ctx.fillText(line.text, textX, line.y);

    ctx.globalAlpha = 1;
    ctx.font = layout.titleFont;
    for (const line of layout.titleLines) ctx.fillText(line.text, textX, line.y);

    ctx.font = layout.bodyFont;
    for (const line of layout.bodyLines) ctx.fillText(line.text, textX, line.y);

    if (layout.psLines.length > 0) {
      ctx.globalAlpha = 0.86;
      ctx.font = layout.psFont;
      for (const line of layout.psLines) ctx.fillText(line.text, textX, line.y);
    }

    drawCanvasStamps(ctx, state, width, height);

    ctx.save();
    ctx.fillStyle = state.style.textColor;
    ctx.textAlign = 'right';
    ctx.globalAlpha = 0.85;
    ctx.font = layout.fromFont;
    for (const line of layout.fromLines) {
      ctx.fillText(line.text, width - 210, line.y);
    }
    ctx.restore();
  }

  drawSealStamp(ctx, state.stamp || '感謝', fontStack, width, height, state.style.sealMark);
}

export async function renderLetterToBlob(state: LetterState): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = THEME_TOKENS.canvasWidth;
  canvas.height = getBaseHeight(state);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D Canvas context unavailable');

  const { width, height } = computeCanvasDimensions(state, ctx);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  drawLetterToContext(ctx, state, width, height);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('PNG export failed'));
    }, 'image/png');
  });
}

function triggerDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
}

export async function downloadLetterPng(state: LetterState): Promise<void> {
  const blob = await renderLetterToBlob(state);
  triggerDownload(blob, `kokoro-letter-${state.recipient}.png`);
}

export async function shareLetterPng(state: LetterState): Promise<void> {
  const blob = await renderLetterToBlob(state);
  const file = new File([blob], `kokoro-letter-${state.recipient}.png`, { type: 'image/png' });
  if (typeof navigator !== 'undefined' && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ title: state.title || 'こころレター', files: [file] });
      return;
    } catch {
      // Fallback to download
    }
  }
  triggerDownload(blob, `kokoro-letter-${state.recipient}.png`);
}
