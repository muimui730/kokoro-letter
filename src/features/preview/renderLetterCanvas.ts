import { getFontStack, type LetterState } from '../../core/letter';
import { drawCanvasStamps, drawShapeDecorations } from './canvasDecor';

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const rawLine of text.split(/\r?\n/)) {
    if (!rawLine) {
      lines.push('');
      continue;
    }
    let current = '';
    for (const ch of Array.from(rawLine)) {
      const candidate = current + ch;
      if (ctx.measureText(candidate).width > maxWidth && current) {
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

function drawVerticalBody(
  ctx: CanvasRenderingContext2D,
  state: LetterState,
  fontStack: string,
  w: number,
  h: number
): void {
  const bodySize = Math.round(state.style.fontSize * 1.9);
  const colWidth = Math.round(bodySize * (state.style.lineSpacing === 'relaxed' ? 1.8 : 1.5));
  const topY = 270;
  const bottomY = h - 220;
  ctx.font = `400 ${bodySize}px ${fontStack}`;
  ctx.textAlign = 'center';

  let x = w - 130;
  let y = topY;
  for (const ch of Array.from(state.body)) {
    if (ch === '\n') {
      x -= colWidth;
      y = topY;
      continue;
    }
    if (x < 120) break;
    ctx.fillText(ch, x, y);
    y += bodySize + 6;
    if (y > bottomY) {
      x -= colWidth;
      y = topY;
    }
  }
}

export async function renderLetterToBlob(state: LetterState): Promise<Blob> {
  const width = 1080;
  const height = state.style.aspectRatio === '1:1' ? 1080 : 1440;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D Canvas context unavailable');

  ctx.fillStyle = state.style.bgColor;
  ctx.fillRect(0, 0, width, height);
  drawShapeDecorations(ctx, state, width, height);

  const fontStack = getFontStack(state.style.fontFamily);
  const textX = state.style.textAlign === 'center' ? width / 2 : 96;
  ctx.textAlign = state.style.textAlign;
  ctx.fillStyle = state.style.textColor;

  ctx.globalAlpha = 0.78;
  ctx.font = `700 32px ${fontStack}`;
  ctx.fillText(state.toName || '大切なあなたへ', textX, 148);

  ctx.globalAlpha = 1;
  ctx.font = `700 44px ${fontStack}`;
  ctx.fillText((state.title || 'ありがとうの手紙').slice(0, 26), textX, 224);

  if (state.style.writingMode === 'vertical') {
    drawVerticalBody(ctx, state, fontStack, width, height);
  } else {
    const bodySize = Math.round(state.style.fontSize * 2.0);
    const mult = state.style.lineSpacing === 'relaxed' ? 1.95 : 1.72;
    const lineHeight = Math.round(bodySize * mult);
    ctx.font = `400 ${bodySize}px ${fontStack}`;
    const maxLines = state.style.aspectRatio === '1:1' ? 10 : 15;
    let y = 312;
    for (const line of wrapLines(ctx, state.body, width - 192).slice(0, maxLines)) {
      ctx.fillText(line, textX, y);
      y += lineHeight;
    }
  }

  if (state.psText) {
    ctx.textAlign = 'left';
    ctx.globalAlpha = 0.86;
    ctx.font = `600 26px ${fontStack}`;
    ctx.fillText(state.psText.slice(0, 46), 96, height - 180);
  }

  drawCanvasStamps(ctx, state, width, height);

  ctx.textAlign = 'right';
  ctx.globalAlpha = 0.85;
  ctx.font = `700 30px ${fontStack}`;
  ctx.fillText(state.fromName || '心をこめて', width - 210, height - 104);

  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#C94040';
  ctx.lineWidth = 5;
  ctx.strokeRect(width - 176, height - 166, 92, 92);
  ctx.fillStyle = '#C94040';
  ctx.textAlign = 'center';
  ctx.font = `700 28px ${fontStack}`;
  ctx.fillText((state.stamp || '感謝').slice(0, 2), width - 130, height - 110);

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
