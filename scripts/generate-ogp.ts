import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';

const WIDTH = 1200;
const HEIGHT = 630;
const STRIDE = 1 + WIDTH * 4;

type RGB = readonly [number, number, number];
type Motif = 'petals' | 'diamond' | 'wave' | 'rays' | 'stripes';

interface OgpTheme {
  bgTop: RGB;
  bgBottom: RGB;
  paper: RGB;
  accent: RGB;
  ribbon: RGB;
  wax: RGB;
  orbA: RGB;
  orbB: RGB;
  motif: Motif;
}

const ROUTE_THEMES: Record<string, OgpTheme> = {
  index: { bgTop: [255, 246, 239], bgBottom: [244, 226, 214], paper: [255, 253, 250], accent: [201, 91, 72], ribbon: [232, 198, 188], wax: [215, 68, 68], orbA: [248, 206, 198], orbB: [232, 244, 234], motif: 'petals' },
  partner: { bgTop: [255, 240, 243], bgBottom: [248, 216, 224], paper: [255, 252, 253], accent: [212, 82, 108], ribbon: [244, 194, 206], wax: [198, 48, 82], orbA: [252, 196, 212], orbB: [255, 228, 214], motif: 'petals' },
  friend: { bgTop: [238, 250, 244], bgBottom: [216, 238, 226], paper: [253, 255, 254], accent: [48, 146, 104], ribbon: [178, 222, 202], wax: [232, 148, 56], orbA: [198, 238, 218], orbB: [248, 236, 196], motif: 'diamond' },
  family: { bgTop: [252, 246, 234], bgBottom: [238, 226, 204], paper: [255, 253, 247], accent: [178, 114, 62], ribbon: [224, 202, 170], wax: [196, 86, 58], orbA: [244, 222, 190], orbB: [222, 236, 216], motif: 'wave' },
  cheer: { bgTop: [255, 248, 232], bgBottom: [248, 230, 192], paper: [255, 254, 249], accent: [218, 126, 38], ribbon: [244, 208, 142], wax: [212, 78, 52], orbA: [252, 224, 158], orbB: [214, 238, 248], motif: 'rays' },
  yoroshiku: { bgTop: [252, 244, 236], bgBottom: [240, 220, 208], paper: [255, 253, 250], accent: [188, 72, 68], ribbon: [230, 186, 172], wax: [194, 52, 52], orbA: [246, 202, 196], orbB: [246, 228, 188], motif: 'wave' },
  sorry: { bgTop: [240, 245, 250], bgBottom: [220, 230, 242], paper: [252, 254, 255], accent: [78, 112, 148], ribbon: [188, 206, 226], wax: [112, 134, 168], orbA: [204, 222, 242], orbB: [226, 238, 232], motif: 'wave' },
  anniversary: { bgTop: [28, 38, 62], bgBottom: [18, 24, 42], paper: [252, 249, 242], accent: [196, 156, 78], ribbon: [226, 198, 132], wax: [184, 58, 66], orbA: [78, 96, 144], orbB: [132, 108, 66], motif: 'diamond' },
  parents: { bgTop: [250, 244, 234], bgBottom: [234, 222, 204], paper: [255, 253, 248], accent: [158, 96, 62], ribbon: [216, 194, 168], wax: [184, 72, 58], orbA: [238, 214, 188], orbB: [214, 230, 214], motif: 'wave' },
  work: { bgTop: [238, 243, 248], bgBottom: [218, 226, 236], paper: [254, 254, 255], accent: [52, 86, 128], ribbon: [182, 198, 218], wax: [168, 64, 58], orbA: [198, 214, 234], orbB: [226, 234, 228], motif: 'stripes' },
  birthday: { bgTop: [255, 242, 236], bgBottom: [252, 218, 212], paper: [255, 253, 250], accent: [228, 86, 102], ribbon: [248, 196, 122], wax: [226, 68, 88], orbA: [254, 208, 148], orbB: [248, 196, 218], motif: 'rays' },
  soubetsu: { bgTop: [244, 248, 242], bgBottom: [222, 232, 222], paper: [254, 255, 252], accent: [74, 124, 96], ribbon: [186, 212, 196], wax: [194, 92, 68], orbA: [204, 228, 212], orbB: [244, 224, 206], motif: 'stripes' },
  uchiiwai: { bgTop: [254, 248, 242], bgBottom: [244, 230, 216], paper: [255, 254, 250], accent: [192, 74, 62], ribbon: [226, 194, 146], wax: [198, 56, 52], orbA: [246, 220, 184], orbB: [248, 210, 206], motif: 'diamond' },
  oshikatsu: { bgTop: [246, 238, 255], bgBottom: [224, 208, 252], paper: [255, 253, 255], accent: [138, 72, 212], ribbon: [238, 162, 214], wax: [222, 68, 148], orbA: [216, 186, 252], orbB: [252, 196, 228], motif: 'rays' },
  mother: { bgTop: [255, 240, 242], bgBottom: [250, 214, 220], paper: [255, 252, 252], accent: [216, 76, 98], ribbon: [244, 188, 198], wax: [206, 56, 78], orbA: [252, 194, 204], orbB: [252, 228, 208], motif: 'petals' },
  father: { bgTop: [236, 242, 250], bgBottom: [210, 222, 238], paper: [253, 254, 255], accent: [42, 78, 128], ribbon: [176, 198, 224], wax: [196, 142, 54], orbA: [190, 210, 236], orbB: [238, 224, 186], motif: 'stripes' },
  keiro: { bgTop: [248, 244, 234], bgBottom: [232, 224, 204], paper: [255, 253, 248], accent: [122, 92, 142], ribbon: [206, 192, 152], wax: [176, 76, 68], orbA: [222, 208, 234], orbB: [234, 226, 192], motif: 'wave' },
  sotsugyo: { bgTop: [255, 244, 246], bgBottom: [246, 222, 228], paper: [255, 253, 253], accent: [218, 102, 126], ribbon: [242, 198, 208], wax: [196, 72, 94], orbA: [252, 208, 220], orbB: [218, 236, 248], motif: 'petals' },
  nengajo: { bgTop: [254, 246, 238], bgBottom: [244, 224, 208], paper: [255, 253, 248], accent: [198, 52, 48], ribbon: [216, 174, 86], wax: [194, 42, 42], orbA: [248, 202, 188], orbB: [246, 226, 168], motif: 'diamond' },
  omimai: { bgTop: [240, 250, 246], bgBottom: [220, 238, 232], paper: [253, 255, 254], accent: [74, 146, 128], ribbon: [184, 220, 210], wax: [108, 168, 146], orbA: [202, 236, 226], orbB: [242, 240, 216], motif: 'wave' },
};

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.allocUnsafe(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.allocUnsafe(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function blendPixel(raw: Buffer, idx: number, r: number, g: number, b: number, a: number): void {
  if (a === 255) {
    raw[idx] = r;
    raw[idx + 1] = g;
    raw[idx + 2] = b;
    raw[idx + 3] = 255;
    return;
  }
  const inv = 255 - a;
  raw[idx] = (r * a + raw[idx] * inv) >> 8;
  raw[idx + 1] = (g * a + raw[idx + 1] * inv) >> 8;
  raw[idx + 2] = (b * a + raw[idx + 2] * inv) >> 8;
  raw[idx + 3] = 255;
}

function fillRect(raw: Buffer, x0: number, y0: number, w: number, h: number, c: RGB, a = 255): void {
  const xs = Math.max(0, x0);
  const xe = Math.min(WIDTH, x0 + w);
  const ys = Math.max(0, y0);
  const ye = Math.min(HEIGHT, y0 + h);
  const [r, g, b] = c;
  for (let y = ys; y < ye; y += 1) {
    let idx = y * STRIDE + 1 + xs * 4;
    for (let x = xs; x < xe; x += 1, idx += 4) blendPixel(raw, idx, r, g, b, a);
  }
}

function fillCircle(raw: Buffer, cx: number, cy: number, radius: number, c: RGB, a = 255): void {
  const r2 = radius * radius;
  const ys = Math.max(0, cy - radius);
  const ye = Math.min(HEIGHT - 1, cy + radius);
  const [r, g, b] = c;
  for (let y = ys; y <= ye; y += 1) {
    const dy = y - cy;
    const dxMax = Math.floor(Math.sqrt(r2 - dy * dy));
    const xs = Math.max(0, cx - dxMax);
    const xe = Math.min(WIDTH - 1, cx + dxMax);
    let idx = y * STRIDE + 1 + xs * 4;
    for (let x = xs; x <= xe; x += 1, idx += 4) blendPixel(raw, idx, r, g, b, a);
  }
}

function drawLine(raw: Buffer, x0: number, y0: number, x1: number, y1: number, thick: number, c: RGB): void {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  const rad = Math.max(1, thick >> 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = steps === 0 ? 0 : i / steps;
    fillCircle(raw, Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), rad, c);
  }
}

function drawMotif(raw: Buffer, theme: OgpTheme): void {
  if (theme.motif === 'petals') {
    for (const [x, y, rad] of [[120, 480, 26], [1085, 130, 24], [1060, 470, 30], [210, 88, 18]]) {
      fillCircle(raw, x, y, rad, theme.accent, 34);
    }
  } else if (theme.motif === 'diamond') {
    for (const [cx, cy] of [[105, 315], [1095, 315]]) {
      for (let d = -36; d <= 36; d += 1) {
        const w = 36 - Math.abs(d);
        fillRect(raw, cx - w, cy + d, w * 2, 1, theme.ribbon, 120);
      }
    }
  } else if (theme.motif === 'rays') {
    for (let i = 0; i < 6; i += 1) fillRect(raw, 70 + i * 14, 74, 4, 472, theme.ribbon, 65);
    for (let i = 0; i < 6; i += 1) fillRect(raw, 1082 + i * 14, 74, 4, 472, theme.ribbon, 65);
  } else if (theme.motif === 'stripes') {
    for (let y = 90; y < 540; y += 36) fillRect(raw, 140, y, 22, 12, theme.ribbon, 110);
  } else {
    for (let x = 160; x <= 1040; x += 64) fillCircle(raw, x, 560, 26, theme.ribbon, 45);
  }
}

const IHDR = (() => {
  const buf = Buffer.alloc(13);
  buf.writeUInt32BE(WIDTH, 0);
  buf.writeUInt32BE(HEIGHT, 4);
  buf[8] = 8;
  buf[9] = 6;
  return buf;
})();
const PNG_SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const IEND_CHUNK = pngChunk('IEND', Buffer.alloc(0));
const IHDR_CHUNK = pngChunk('IHDR', IHDR);

function renderThemePng(raw: Buffer, theme: OgpTheme): Buffer {
  for (let y = 0; y < HEIGHT; y += 1) {
    const rowOff = y * STRIDE;
    raw[rowOff] = 0;
    const ty = y / HEIGHT;
    const r = Math.round(theme.bgTop[0] + (theme.bgBottom[0] - theme.bgTop[0]) * ty);
    const g = Math.round(theme.bgTop[1] + (theme.bgBottom[1] - theme.bgTop[1]) * ty);
    const b = Math.round(theme.bgTop[2] + (theme.bgBottom[2] - theme.bgTop[2]) * ty);
    let idx = rowOff + 1;
    for (let x = 0; x < WIDTH; x += 1, idx += 4) {
      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = 255;
    }
  }

  fillCircle(raw, 175, 115, 145, theme.orbA, 95);
  fillCircle(raw, 1030, 520, 165, theme.orbB, 115);
  drawMotif(raw, theme);

  fillRect(raw, 152, 86, 912, 472, [70, 52, 42], 24);
  fillRect(raw, 140, 74, 920, 472, theme.paper);
  fillRect(raw, 140, 74, 920, 10, theme.accent);
  fillRect(raw, 140, 540, 920, 6, theme.ribbon);
  fillRect(raw, 140, 74, 6, 472, theme.ribbon);
  fillRect(raw, 1054, 74, 6, 472, theme.ribbon);

  fillRect(raw, 210, 142, 132, 8, theme.accent);
  fillRect(raw, 210, 182, 430, 26, [46, 38, 36]);
  fillRect(raw, 210, 246, 560, 10, [120, 108, 100], 110);
  fillRect(raw, 210, 286, 520, 10, [120, 108, 100], 110);
  fillRect(raw, 210, 326, 480, 10, [120, 108, 100], 110);
  fillRect(raw, 210, 366, 360, 10, [120, 108, 100], 110);

  fillRect(raw, 210, 446, 176, 44, [6, 199, 85]);
  fillRect(raw, 404, 446, 160, 44, [17, 24, 39]);

  fillRect(raw, 822, 176, 170, 118, theme.bgTop);
  drawLine(raw, 822, 176, 992, 176, 4, theme.accent);
  drawLine(raw, 822, 294, 992, 294, 4, theme.accent);
  drawLine(raw, 822, 176, 822, 294, 4, theme.accent);
  drawLine(raw, 992, 176, 992, 294, 4, theme.accent);
  drawLine(raw, 822, 176, 907, 244, 4, theme.accent);
  drawLine(raw, 992, 176, 907, 244, 4, theme.accent);
  fillCircle(raw, 907, 246, 19, theme.wax);
  fillCircle(raw, 907, 246, 11, theme.ribbon, 90);

  fillRect(raw, 918, 418, 74, 74, theme.accent, 34);
  drawLine(raw, 918, 418, 992, 418, 4, theme.accent);
  drawLine(raw, 918, 492, 992, 492, 4, theme.accent);
  drawLine(raw, 918, 418, 918, 492, 4, theme.accent);
  drawLine(raw, 992, 418, 992, 492, 4, theme.accent);

  const compressed = zlib.deflateSync(raw, { level: 3 });
  return Buffer.concat([PNG_SIG, IHDR_CHUNK, pngChunk('IDAT', compressed), IEND_CHUNK]);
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
  const started = Date.now();
  const publicDir = path.resolve(process.cwd(), 'public');
  const ogpDir = path.join(publicDir, 'ogp');
  await fs.mkdir(ogpDir, { recursive: true });

  const sharedRaw = Buffer.allocUnsafe(STRIDE * HEIGHT);
  const slugs = Object.keys(ROUTE_THEMES);
  let totalBytes = 0;

  for (const slug of slugs) {
    const pngBuf = renderThemePng(sharedRaw, ROUTE_THEMES[slug]);
    totalBytes += pngBuf.byteLength;
    await fs.writeFile(path.join(ogpDir, `${slug}.png`), pngBuf);
    if (slug === 'index') {
      await fs.writeFile(path.join(publicDir, 'ogp.png'), pngBuf);
    }
  }

  await fs.writeFile(path.join(publicDir, 'ogp.svg'), OGP_SVG, 'utf-8');
  const elapsed = Date.now() - started;
  console.log(
    `Generated ${slugs.length} route OGP PNGs (+ public/ogp.png, ogp.svg) in ${elapsed}ms (${Math.round(totalBytes / 1024)} KiB total)`
  );
}

main().catch((err) => {
  console.error('OGP generation failed:', err);
  process.exit(1);
});
