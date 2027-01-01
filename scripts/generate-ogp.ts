import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';

const WIDTH = 1200;
const HEIGHT = 630;

function makeCrcTable(): Uint32Array {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
}

const CRC_TABLE = makeCrcTable();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function setPixel(raw: Buffer, x: number, y: number, r: number, g: number, b: number, a = 255): void {
  if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT) return;
  const idx = y * (1 + WIDTH * 4) + 1 + x * 4;
  if (a === 255) {
    raw[idx] = r;
    raw[idx + 1] = g;
    raw[idx + 2] = b;
    raw[idx + 3] = 255;
    return;
  }
  const alpha = a / 255;
  const inv = 1 - alpha;
  raw[idx] = Math.round(r * alpha + raw[idx] * inv);
  raw[idx + 1] = Math.round(g * alpha + raw[idx + 1] * inv);
  raw[idx + 2] = Math.round(b * alpha + raw[idx + 2] * inv);
  raw[idx + 3] = 255;
}

function fillRect(
  raw: Buffer,
  x0: number,
  y0: number,
  w: number,
  h: number,
  r: number,
  g: number,
  b: number,
  a = 255
): void {
  const xEnd = Math.min(WIDTH, x0 + w);
  const yEnd = Math.min(HEIGHT, y0 + h);
  for (let y = Math.max(0, y0); y < yEnd; y += 1) {
    for (let x = Math.max(0, x0); x < xEnd; x += 1) {
      setPixel(raw, x, y, r, g, b, a);
    }
  }
}

function fillCircle(raw: Buffer, cx: number, cy: number, radius: number, r: number, g: number, b: number, a = 255): void {
  const r2 = radius * radius;
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      if (dx * dx + dy * dy <= r2) {
        setPixel(raw, cx + dx, cy + dy, r, g, b, a);
      }
    }
  }
}

function drawLine(
  raw: Buffer,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  thickness: number,
  r: number,
  g: number,
  b: number
): void {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= steps; i += 1) {
    const t = steps === 0 ? 0 : i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    fillCircle(raw, x, y, Math.max(1, Math.floor(thickness / 2)), r, g, b);
  }
}

function renderOgpPngBuffer(): Buffer {
  const stride = 1 + WIDTH * 4;
  const raw = Buffer.alloc(stride * HEIGHT);

  for (let y = 0; y < HEIGHT; y += 1) {
    raw[y * stride] = 0;
    const ty = y / HEIGHT;
    for (let x = 0; x < WIDTH; x += 1) {
      const tx = x / WIDTH;
      const r = Math.round(255 - ty * 9 - tx * 4);
      const g = Math.round(246 - ty * 17 - tx * 6);
      const b = Math.round(239 - ty * 20 - tx * 8);
      setPixel(raw, x, y, r, g, b);
    }
  }

  fillCircle(raw, 180, 120, 140, 248, 206, 198, 90);
  fillCircle(raw, 1030, 520, 160, 232, 244, 234, 110);

  fillRect(raw, 152, 86, 912, 472, 90, 58, 42, 22);
  fillRect(raw, 140, 74, 920, 472, 255, 253, 250);
  fillRect(raw, 140, 74, 920, 6, 201, 91, 72);
  fillRect(raw, 140, 540, 920, 6, 232, 198, 188);
  fillRect(raw, 140, 74, 6, 472, 232, 198, 188);
  fillRect(raw, 1054, 74, 6, 472, 232, 198, 188);

  fillRect(raw, 210, 142, 120, 8, 201, 91, 72);
  fillRect(raw, 210, 182, 420, 26, 46, 36, 33);
  fillRect(raw, 210, 246, 560, 10, 120, 106, 98, 110);
  fillRect(raw, 210, 286, 520, 10, 120, 106, 98, 110);
  fillRect(raw, 210, 326, 480, 10, 120, 106, 98, 110);
  fillRect(raw, 210, 366, 360, 10, 120, 106, 98, 110);

  fillRect(raw, 210, 446, 176, 44, 6, 199, 85);
  fillRect(raw, 404, 446, 160, 44, 17, 24, 39);

  fillRect(raw, 822, 176, 170, 118, 255, 245, 238);
  drawLine(raw, 822, 176, 992, 176, 4, 201, 91, 72);
  drawLine(raw, 822, 294, 992, 294, 4, 201, 91, 72);
  drawLine(raw, 822, 176, 822, 294, 4, 201, 91, 72);
  drawLine(raw, 992, 176, 992, 294, 4, 201, 91, 72);
  drawLine(raw, 822, 176, 907, 244, 4, 201, 91, 72);
  drawLine(raw, 992, 176, 907, 244, 4, 201, 91, 72);
  fillCircle(raw, 899, 246, 12, 225, 75, 75);
  fillCircle(raw, 915, 246, 12, 225, 75, 75);
  fillCircle(raw, 907, 256, 13, 225, 75, 75);

  fillRect(raw, 918, 418, 74, 74, 201, 64, 64, 30);
  drawLine(raw, 918, 418, 992, 418, 4, 201, 64, 64);
  drawLine(raw, 918, 492, 992, 492, 4, 201, 64, 64);
  drawLine(raw, 918, 418, 918, 492, 4, 201, 64, 64);
  drawLine(raw, 992, 418, 992, 492, 4, 201, 64, 64);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(WIDTH, 0);
  ihdr.writeUInt32BE(HEIGHT, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

const OGP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" fill="none">
  <rect width="1200" height="630" fill="#FFF8F3"/>
  <rect x="140" y="74" width="920" height="472" rx="24" fill="#FFFFFF" stroke="#E8C6BC" stroke-width="4"/>
  <rect x="210" y="140" width="120" height="8" rx="4" fill="#C95B48"/>
  <rect x="822" y="176" width="170" height="118" rx="12" fill="#FFF5EE" stroke="#C95B48" stroke-width="5"/>
  <path d="M826 182L907 244L988 182" stroke="#C95B48" stroke-width="5" stroke-linecap="round"/>
</svg>
`;

async function main(): Promise<void> {
  const publicDir = path.resolve(process.cwd(), 'public');
  await fs.mkdir(publicDir, { recursive: true });
  const pngBuffer = renderOgpPngBuffer();
  await fs.writeFile(path.join(publicDir, 'ogp.png'), pngBuffer);
  await fs.writeFile(path.join(publicDir, 'ogp.svg'), OGP_SVG, 'utf-8');
  console.log(`Generated static 1200x630 OGP card -> public/ogp.png (${pngBuffer.byteLength} bytes)`);
}

main().catch((err) => {
  console.error('OGP generation failed:', err);
  process.exit(1);
});
