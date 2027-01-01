export interface QrMatrix {
  size: number;
  modules: Uint8Array;
}

type EccLevel = 'L' | 'M';

const TOTAL_CW = [0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346, 404, 466, 532, 581, 655];
const EC_SPEC: Record<EccLevel, readonly [number, number][]> = {
  L: [
    [0, 0], [7, 1], [10, 1], [15, 1], [20, 1], [26, 1], [18, 2], [20, 2], [24, 2],
    [30, 2], [18, 4], [20, 4], [24, 4], [26, 4], [30, 4], [22, 6],
  ],
  M: [
    [0, 0], [10, 1], [16, 1], [26, 1], [18, 2], [24, 2], [16, 4], [18, 4], [22, 4],
    [22, 5], [26, 5], [30, 5], [22, 8], [22, 9], [24, 9], [24, 10],
  ],
};
const ALIGN_POS: readonly (readonly number[])[] = [
  [], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42],
  [6, 26, 46], [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66],
  [6, 26, 48, 70],
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i += 1) {
  GF_EXP[i] = x;
  GF_EXP[i + 255] = x;
  GF_LOG[x] = i;
  x = (x << 1) ^ (x & 0x80 ? 0x11d : 0);
}

const gfMul = (a: number, b: number): number =>
  a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];

function rsRemainder(data: Uint8Array, ecLen: number): Uint8Array {
  let gen = new Uint8Array([1]);
  for (let i = 0; i < ecLen; i += 1) {
    const next = new Uint8Array(gen.length + 1);
    for (let j = 0; j < gen.length; j += 1) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], GF_EXP[i]);
    }
    gen = next;
  }
  const rem = new Uint8Array(ecLen);
  for (let i = 0; i < data.length; i += 1) {
    const factor = data[i] ^ rem[0];
    rem.copyWithin(0, 1);
    rem[ecLen - 1] = 0;
    for (let j = 0; j < ecLen; j += 1) rem[j] ^= gfMul(gen[j + 1], factor);
  }
  return rem;
}

function selectVersion(byteLen: number, ecc: EccLevel): number {
  for (let v = 1; v <= 15; v += 1) {
    const [ecPerBlk, numBlks] = EC_SPEC[ecc][v];
    const dataCap = TOTAL_CW[v] - ecPerBlk * numBlks;
    if (4 + (v <= 9 ? 8 : 16) + byteLen * 8 <= dataCap * 8) return v;
  }
  throw new Error('QR payload exceeds Version 15 capacity');
}

function buildCodewords(bytes: Uint8Array, version: number, ecc: EccLevel): Uint8Array {
  const [ecPerBlk, numBlks] = EC_SPEC[ecc][version];
  const dataCap = TOTAL_CW[version] - ecPerBlk * numBlks;
  const bits: number[] = [];
  const push = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i -= 1) bits.push((val >>> i) & 1);
  };
  push(0b0100, 4);
  push(bytes.length, version <= 9 ? 8 : 16);
  for (let i = 0; i < bytes.length; i += 1) push(bytes[i], 8);
  push(0, Math.min(4, dataCap * 8 - bits.length));
  while (bits.length & 7) bits.push(0);

  const data = new Uint8Array(dataCap);
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j += 1) b = (b << 1) | bits[i + j];
    data[i >> 3] = b;
  }
  for (let i = bits.length >> 3, p = 0; i < dataCap; i += 1, p ^= 1) data[i] = p ? 0x11 : 0xec;

  const shortLen = Math.floor(dataCap / numBlks);
  const shortBlks = numBlks - (dataCap % numBlks);
  const dBlks: Uint8Array[] = [];
  const eBlks: Uint8Array[] = [];
  for (let b = 0, off = 0; b < numBlks; b += 1) {
    const len = b < shortBlks ? shortLen : shortLen + 1;
    const slice = data.subarray(off, off + len);
    off += len;
    dBlks.push(slice);
    eBlks.push(rsRemainder(slice, ecPerBlk));
  }

  const out = new Uint8Array(TOTAL_CW[version]);
  let pos = 0;
  for (let i = 0; i <= shortLen; i += 1) {
    for (let b = 0; b < numBlks; b += 1) if (i < dBlks[b].length) out[pos++] = dBlks[b][i];
  }
  for (let i = 0; i < ecPerBlk; i += 1) {
    for (let b = 0; b < numBlks; b += 1) out[pos++] = eBlks[b][i];
  }
  return out;
}

function drawAlignPattern(
  set: (x: number, y: number, dark: boolean) => void,
  cx: number,
  cy: number
): void {
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  }
}

function drawVersionBits(
  set: (x: number, y: number, dark: boolean) => void,
  size: number,
  ver: number
): void {
  if (ver < 7) return;
  let rem = ver;
  for (let i = 0; i < 12; i += 1) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
  const bits = (ver << 12) | rem;
  for (let i = 0; i < 18; i += 1) {
    const bit = ((bits >>> i) & 1) === 1;
    const a = size - 11 + (i % 3);
    const b = Math.floor(i / 3);
    set(a, b, bit);
    set(b, a, bit);
  }
}

function drawFindersAndTiming(
  set: (x: number, y: number, dark: boolean) => void,
  size: number
): void {
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        set(cx + dx, cy + dy, d !== 2 && d !== 4);
      }
    }
  }
  for (let i = 8; i < size - 8; i += 1) {
    set(i, 6, (i & 1) === 0);
    set(6, i, (i & 1) === 0);
  }
}

function drawFunctionPatterns(size: number, ver: number, mod: Uint8Array, fn: Uint8Array): void {
  const set = (x: number, y: number, dark: boolean) => {
    if (x >= 0 && y >= 0 && x < size && y < size) {
      mod[y * size + x] = dark ? 1 : 0;
      fn[y * size + x] = 1;
    }
  };
  drawFindersAndTiming(set, size);
  const coords = ALIGN_POS[ver];
  for (let i = 0; i < coords.length; i += 1) {
    for (let j = 0; j < coords.length; j += 1) {
      const corner = (i === 0 && j === 0) || (i === 0 && j === coords.length - 1) || (i === coords.length - 1 && j === 0);
      if (!corner) drawAlignPattern(set, coords[i], coords[j]);
    }
  }
  for (let i = 0; i <= 8; i += 1) if (i !== 6) { set(8, i, false); set(i, 8, false); }
  for (let i = 0; i < 8; i += 1) { set(size - 1 - i, 8, false); set(8, size - 1 - i, false); }
  set(8, size - 8, true);
  drawVersionBits(set, size, ver);
}

function writeFormatBits(size: number, mod: Uint8Array, ecc: EccLevel, mask: number): void {
  const data = ((ecc === 'L' ? 1 : 0) << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i += 1) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const bits = ((data << 10) | rem) ^ 0x5412;
  const put = (x: number, y: number, idx: number) => { mod[y * size + x] = (bits >>> idx) & 1; };
  for (let i = 0; i <= 5; i += 1) put(8, i, i);
  put(8, 7, 6); put(8, 8, 7); put(7, 8, 8);
  for (let i = 9; i < 15; i += 1) put(14 - i, 8, i);
  for (let i = 0; i < 8; i += 1) put(size - 1 - i, 8, i);
  for (let i = 8; i < 15; i += 1) put(8, size - 15 + i, i);
}

const MASK_FNS: readonly ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

function computePenalty(size: number, m: Uint8Array): number {
  let pen = 0;
  let dark = 0;
  for (let y = 0; y < size; y += 1) {
    let r = 1;
    let c = 1;
    for (let x = 0; x < size; x += 1) {
      const v = m[y * size + x];
      dark += v;
      if (x > 0) {
        if (v === m[y * size + x - 1]) r += 1; else { if (r >= 5) pen += r - 2; r = 1; }
        if (m[x * size + y] === m[(x - 1) * size + y]) c += 1; else { if (c >= 5) pen += c - 2; c = 1; }
      }
      if (x < size - 1 && y < size - 1 && v === m[y * size + x + 1] && v === m[(y + 1) * size + x] && v === m[(y + 1) * size + x + 1]) {
        pen += 3;
      }
    }
    if (r >= 5) pen += r - 2;
    if (c >= 5) pen += c - 2;
  }
  return pen + Math.floor(Math.abs((dark * 100) / (size * size) - 50) / 5) * 10;
}

export function encodeQrMatrix(text: string, ecc: EccLevel = 'L'): QrMatrix {
  const bytes = new TextEncoder().encode(text);
  const version = selectVersion(bytes.length, ecc);
  const size = version * 4 + 17;
  const codewords = buildCodewords(bytes, version, ecc);
  const base = new Uint8Array(size * size);
  const fn = new Uint8Array(size * size);
  drawFunctionPatterns(size, version, base, fn);

  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert += 1) {
      const y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
      for (let j = 0; j < 2; j += 1) {
        const x = right - j;
        if (!fn[y * size + x]) {
          base[y * size + x] = bitIdx < totalBits ? ((codewords[bitIdx >> 3] >>> (7 - (bitIdx & 7))) & 1) : 0;
          bitIdx += 1;
        }
      }
    }
  }

  let bestPen = Infinity;
  let best = base;
  for (let mask = 0; mask < 8; mask += 1) {
    const cand = base.slice();
    const maskFn = MASK_FNS[mask];
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        if (!fn[y * size + x] && maskFn(x, y)) cand[y * size + x] ^= 1;
      }
    }
    writeFormatBits(size, cand, ecc, mask);
    const p = computePenalty(size, cand);
    if (p < bestPen) { bestPen = p; best = cand; }
  }
  return { size, modules: best };
}

const escapeAttr = (v: string): string =>
  v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function renderQrSvg(text: string, label = '手紙を開くQRコード'): string {
  const { size, modules } = encodeQrMatrix(text, 'L');
  const quiet = 4;
  const dim = size + quiet * 2;
  const parts: string[] = [];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; ) {
      if (modules[y * size + x] === 1) {
        const s = x;
        while (x < size && modules[y * size + x] === 1) x += 1;
        parts.push(`M${s + quiet} ${y + quiet}h${x - s}v1h-${x - s}z`);
      } else x += 1;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges" role="img" aria-label="${escapeAttr(label)}"><rect width="${dim}" height="${dim}" fill="#ffffff"/><path d="${parts.join('')}" fill="#1a1715"/></svg>`;
}
