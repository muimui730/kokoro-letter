import type { LetterState } from '../../core/letter';
import { getStampDef } from '../../core/stamps';
import { SHAPE_TOKENS, THEME_TOKENS } from '../../core/themeTokens';

export type Canvas2DContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

function drawSparkle(ctx: Canvas2DContext, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx, cy, cx + r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + r);
  ctx.quadraticCurveTo(cx, cy, cx - r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - r);
  ctx.fill();
}

function drawOuterShapeFrame(ctx: Canvas2DContext, shape: string, textColor: string, w: number, h: number): void {
  if (shape === 'polaroid') {
    ctx.fillStyle = SHAPE_TOKENS.polaroidFrame;
    ctx.fillRect(0, 0, w, 36);
    ctx.fillRect(0, 0, 36, h);
    ctx.fillRect(w - 36, 0, 36, h);
    ctx.fillRect(0, h - 148, w, 148);
    return;
  }
  if (shape === 'airmail') {
    const colors = SHAPE_TOKENS.airmailColors;
    for (let i = 0; i * 42 < w - 60; i += 1) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(34 + i * 42, 26, 28, 12);
      ctx.fillRect(34 + i * 42, h - 38, 28, 12);
    }
    for (let j = 0; j * 42 < h - 80; j += 1) {
      ctx.fillStyle = colors[(j + 1) % colors.length];
      ctx.fillRect(26, 44 + j * 42, 12, 28);
      ctx.fillRect(w - 38, 44 + j * 42, 12, 28);
    }
    return;
  }
  if (shape === 'goldfoil' || shape === 'kintsugi') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#B88930');
    grad.addColorStop(0.32, '#F3DF9F');
    grad.addColorStop(0.55, SHAPE_TOKENS.goldfoilOuter);
    grad.addColorStop(0.8, '#F6E6B2');
    grad.addColorStop(1, '#A97B27');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 7;
    ctx.strokeRect(40, 40, w - 80, h - 80);

    const sheen = ctx.createLinearGradient(0, 0, w, h * 0.65);
    sheen.addColorStop(0, 'rgba(255, 248, 220, 0)');
    sheen.addColorStop(0.46, 'rgba(255, 248, 220, 0.14)');
    sheen.addColorStop(0.54, 'rgba(255, 248, 220, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(44, 44, w - 88, h - 88);
    return;
  }
  ctx.strokeStyle =
    shape === 'ribbon'
      ? SHAPE_TOKENS.ribbonBorder
      : shape === 'botanical'
        ? SHAPE_TOKENS.botanicalBorder
        : `${textColor}33`;
  ctx.lineWidth = shape === 'ribbon' ? 16 : 4;
  ctx.strokeRect(40, 40, w - 80, h - 80);
}

function drawInnerPaperPattern(
  ctx: Canvas2DContext,
  shape: string,
  textColor: string,
  w: number,
  h: number,
  bodyLineYs?: readonly number[]
): void {
  if (shape === 'goldfoil') {
    ctx.strokeStyle = SHAPE_TOKENS.goldfoilInner;
    ctx.lineWidth = 3;
    ctx.strokeRect(58, 58, w - 116, h - 116);
    return;
  }
  if (shape !== 'lined') return;
  ctx.strokeStyle = `${textColor}22`;
  ctx.lineWidth = 2;
  const ys =
    bodyLineYs && bodyLineYs.length > 0
      ? bodyLineYs.map((y) => y + 12)
      : Array.from(
          { length: Math.max(0, Math.floor((h - THEME_TOKENS.padBottom - 320) / 64)) },
          (_, i) => 320 + i * 64
        );
  for (const y of ys) {
    if (y > h - THEME_TOKENS.padBottom + 16) break;
    ctx.beginPath();
    ctx.moveTo(84, y);
    ctx.lineTo(w - 84, y);
    ctx.stroke();
  }
}

export function drawShapeDecorations(
  ctx: Canvas2DContext,
  state: LetterState,
  w: number,
  h: number,
  bodyLineYs?: readonly number[]
): void {
  const { shape, textColor, frameDecor } = state.style;
  ctx.save();
  drawOuterShapeFrame(ctx, shape, textColor, w, h);
  if (shape === 'goldfoil' || shape === 'lined') {
    drawInnerPaperPattern(ctx, shape, textColor, w, h, bodyLineYs);
  } else if (shape === 'washi') {
    // Deterministic fine paper fibers + organic grain speckles
    ctx.strokeStyle = `${textColor}14`;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 64; i += 1) {
      const hash = ((i + 1) * 2654435761) >>> 0;
      const x = (hash % (w - 140)) + 70;
      const y = (((hash >>> 10) * 197) % (h - 140)) + 70;
      const len = 16 + (hash % 24);
      const dy = ((hash >>> 4) % 13) - 6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + len * 0.5, y + dy * 0.4, x + len, y + dy);
      ctx.stroke();
    }
    ctx.fillStyle = `${textColor}0C`;
    for (let j = 0; j < 180; j += 1) {
      const h2 = ((j + 17) * 2246822519) >>> 0;
      const gx = (h2 % (w - 96)) + 48;
      const gy = (((h2 >>> 11) * 313) % (h - 96)) + 48;
      const r = 1 + (h2 % 2);
      ctx.fillRect(gx, gy, r, r);
    }
  } else if (shape === 'ribbon') {
    ctx.fillStyle = SHAPE_TOKENS.ribbonTab;
    ctx.fillRect(w / 2 - 54, 22, 108, 36);
  } else if (shape === 'botanical') {
    ctx.fillStyle = SHAPE_TOKENS.botanicalAccent;
    ctx.beginPath();
    ctx.arc(92, 92, 42, 0, Math.PI * 2);
    ctx.arc(w - 92, h - 92, 48, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === 'kintsugi') {
    ctx.strokeStyle = SHAPE_TOKENS.kintsugiLine;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(60, h * 0.28);
    ctx.quadraticCurveTo(w * 0.45, h * 0.36, w - 64, h * 0.18);
    ctx.moveTo(w * 0.22, h - 68);
    ctx.quadraticCurveTo(w * 0.62, h * 0.72, w - 58, h * 0.84);
    ctx.stroke();
  }

  if (frameDecor === 'corners') {
    ctx.strokeStyle = SHAPE_TOKENS.cornerAccent;
    ctx.lineWidth = 5;
    for (const [cx, cy, dx, dy] of [
      [68, 68, 36, 36],
      [w - 68, 68, -36, 36],
      [68, h - 68, 36, -36],
      [w - 68, h - 68, -36, -36],
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy);
      ctx.stroke();
    }
  } else if (frameDecor === 'sparkles') {
    ctx.fillStyle = SHAPE_TOKENS.sparkleColor;
    drawSparkle(ctx, w - 168, 76, 12);
    drawSparkle(ctx, w - 126, 76, 16);
    drawSparkle(ctx, w - 84, 76, 12);
    drawSparkle(ctx, 88, h - 76, 12);
  } else if (frameDecor === 'dots') {
    ctx.fillStyle = SHAPE_TOKENS.dotsColor;
    for (let x = 84; x <= w - 84; x += 48) {
      ctx.beginPath();
      ctx.arc(x, 62, 5, 0, Math.PI * 2);
      ctx.arc(x, h - 62, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawSealStamp(
  ctx: Canvas2DContext,
  stampText: string,
  fontStack: string,
  w: number,
  h: number,
  sealMark?: string
): void {
  const cx = w - 130;
  const cy = h - 120;
  const label = (sealMark?.trim() || stampText || '感謝').slice(0, 2);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((THEME_TOKENS.sealRotateDeg * Math.PI) / 180);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = THEME_TOKENS.sealColor;
  ctx.lineWidth = 5;
  ctx.strokeRect(-46, -46, 92, 92);
  ctx.fillStyle = THEME_TOKENS.sealColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${label.length === 1 ? 36 : 28}px ${fontStack}`;
  ctx.fillText(label, 0, 2);
  ctx.restore();
}

export function drawCanvasStamps(
  ctx: Canvas2DContext,
  state: LetterState,
  w: number,
  h: number
): void {
  if (typeof Path2D === 'undefined') return;
  for (const inst of state.stamps) {
    const def = getStampDef(inst.stampId);
    const px = inst.x * w;
    const py = inst.y * h;
    const sizeScale = 2.4 * inst.scale;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(((inst.rotate ?? 0) * Math.PI) / 180);
    ctx.translate(-24 * sizeScale, -24 * sizeScale);
    ctx.scale(sizeScale, sizeScale);
    for (const p of def.paths) {
      const path = new Path2D(p.d);
      if (p.fill && p.fill !== 'none') {
        ctx.fillStyle = p.fill;
        ctx.fill(path);
      }
      if (p.stroke) {
        ctx.strokeStyle = p.stroke;
        ctx.lineWidth = p.strokeWidth ?? 1.5;
        ctx.stroke(path);
      }
    }
    ctx.restore();
  }
}
