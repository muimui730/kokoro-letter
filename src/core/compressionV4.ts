const V4_PREFIX = '4_';

interface Base64Uint8Array extends Uint8Array {
  toBase64?: (options?: { alphabet?: 'base64' | 'base64url'; omitPadding?: boolean }) => string;
}

interface Base64Uint8ArrayConstructor extends Uint8ArrayConstructor {
  fromBase64?: (
    str: string,
    options?: { alphabet?: 'base64' | 'base64url' }
  ) => Uint8Array;
}

export function isCompressionStreamSupported(): boolean {
  return (
    typeof CompressionStream === 'function' && typeof DecompressionStream === 'function'
  );
}

export function fnv1a32HexV4(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function bytesToBase64Url(bytes: Uint8Array): string {
  const modern = bytes as Base64Uint8Array;
  if (typeof modern.toBase64 === 'function') {
    return modern.toBase64({ alphabet: 'base64url', omitPadding: true });
  }
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function base64UrlToBytes(b64url: string): Uint8Array {
  const modernCtor = Uint8Array as Base64Uint8ArrayConstructor;
  if (typeof modernCtor.fromBase64 === 'function') {
    return modernCtor.fromBase64(b64url, { alphabet: 'base64url' });
  }
  const normalized = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + '='.repeat(padLen);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function transformBytes(
  input: Uint8Array,
  stream: CompressionStream | DecompressionStream
): Promise<Uint8Array> {
  const writer = stream.writable.getWriter();
  const reader = stream.readable.getReader();

  const writePromise = (async () => {
    await writer.write(input as BufferSource);
    await writer.close();
  })();

  const chunks: Uint8Array[] = [];
  let totalLength = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      totalLength += value.byteLength;
    }
  }
  await writePromise;

  const merged = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged;
}

export async function encodePayloadV4(jsonStr: string): Promise<string> {
  if (!isCompressionStreamSupported()) {
    throw new Error('CompressionStream is not supported in this environment');
  }
  const rawBytes = new TextEncoder().encode(jsonStr);
  const compressed = await transformBytes(rawBytes, new CompressionStream('deflate-raw'));
  const body = `${V4_PREFIX}${bytesToBase64Url(compressed)}`;
  return `${body}.${fnv1a32HexV4(body)}`;
}

export async function decodePayloadV4(payloadWithSig: string): Promise<string | null> {
  if (!payloadWithSig || payloadWithSig.length > 12000) return null;
  if (!payloadWithSig.startsWith(V4_PREFIX)) return null;
  if (!isCompressionStreamSupported()) return null;

  const dotIdx = payloadWithSig.lastIndexOf('.');
  if (dotIdx <= V4_PREFIX.length || dotIdx === payloadWithSig.length - 1) return null;

  const body = payloadWithSig.slice(0, dotIdx);
  const checksum = payloadWithSig.slice(dotIdx + 1);
  if (fnv1a32HexV4(body) !== checksum) return null;

  const b64url = body.slice(V4_PREFIX.length);
  if (!/^[A-Za-z0-9_-]+$/.test(b64url)) return null;

  try {
    const compressed = base64UrlToBytes(b64url);
    const decompressed = await transformBytes(
      compressed,
      new DecompressionStream('deflate-raw')
    );
    return new TextDecoder('utf-8', { fatal: true }).decode(decompressed);
  } catch {
    return null;
  }
}
