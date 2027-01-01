import type { LetterState } from '../../core/letter';
import { getStampDef } from '../../core/stamps';

export function drawShapeDecorations(
  ctx: CanvasRenderingContext2D,
  state: LetterState,
  w: number,
  h: number
): void {
  const { shape, textColor, frameDecor } = state.style;
  ctx.save();
  ctx.strokeStyle = shape === 'ribbon' ? '#D96B82' : shape === 'goldfoil' ? '#C9A24E' : `${textColor}33`;
  ctx.lineWidth = shape === 'ribbon' ? 14 : shape === 'goldfoil' ? 6 : 4;
  ctx.strokeRect(40, 40, w - 80, h - 80);

  if (shape === 'goldfoil') {
    ctx.strokeStyle = '#E0BF73';
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 56, w - 112, h - 112);
  } else if (shape === 'lined') {
    ctx.strokeStyle = `${textColor}22`;
    ctx.lineWidth = 2;
    for (let y = 320; y < h - 220; y += 64) {
      ctx.beginPath();
      ctx.moveTo(84, y);
      ctx.lineTo(w - 84, y);
      ctx.stroke();
    }
  } else if (shape === 'washi') {
    ctx.strokeStyle = `${textColor}14`;
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i += 1) {
      const x = ((i * 197) % (w - 160)) + 80;
      const y = ((i * 313) % (h - 160)) + 80;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 28, y + 6);
      ctx.stroke();
    }
  } else if (shape === 'ribbon') {
    ctx.fillStyle = '#E85A71';
    ctx.fillRect(w / 2 - 48, 22, 96, 36);
  } else if (shape === 'botanical') {
    ctx.fillStyle = '#57B87933';
    ctx.beginPath();
    ctx.arc(88, 88, 28, 0, Math.PI * 2);
    ctx.arc(w - 88, h - 88, 32, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === 'polaroid') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(28, h - 150, w - 56, 122);
  } else if (shape === 'airmail') {
    const colors = ['#D94A4A', '#FFFFFF', '#3B78C4'];
    for (let i = 0; i < 24; i += 1) {
      ctx.fillStyle = colors[i % 3];
      ctx.fillRect(40 + i * 42, 34, 28, 10);
      ctx.fillRect(40 + i * 42, h - 44, 28, 10);
    }
  } else if (shape === 'kintsugi') {
    ctx.strokeStyle = 'rgba(201, 162, 78, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(60, h * 0.28);
    ctx.quadraticCurveTo(w * 0.45, h * 0.36, w - 64, h * 0.18);
    ctx.moveTo(w * 0.22, h - 68);
    ctx.quadraticCurveTo(w * 0.62, h * 0.72, w - 58, h * 0.84);
    ctx.stroke();
  }

  if (frameDecor === 'corners') {
    ctx.strokeStyle = '#C4533E';
    ctx.lineWidth = 5;
    for (const [cx, cy, dx, dy] of [[68, 68, 36, 36], [w - 68, 68, -36, 36], [68, h - 68, 36, -36], [w - 68, h - 68, -36, -36]]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy);
      ctx.stroke();
    }
  } else if (frameDecor === 'sparkles' || frameDecor === 'dots') {
    ctx.fillStyle = frameDecor === 'sparkles' ? '#EAB308' : '#D97777';
    for (let i = 0; i < 14; i += 1) {
      ctx.beginPath();
      ctx.arc(90 + i * 70, 62, 5, 0, Math.PI * 2);
      ctx.arc(90 + i * 70, h - 62, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawCanvasStamps(
  ctx: CanvasRenderingContext2D,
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
      if (p.fill !== 'none') {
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
