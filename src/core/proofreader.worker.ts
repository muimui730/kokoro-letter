import * as kuromojiModule from 'kuromoji/build/kuromoji.js';
import { proofreadText, type ProofreadOptions, type ProofreadToken } from './proofreader';

interface RawKuromojiToken {
  surface_form: string;
  pos: string;
  pos_detail_1?: string;
  conjugated_form?: string;
  basic_form?: string;
  word_position?: number;
}

interface Tokenizer {
  tokenize(text: string): RawKuromojiToken[];
}

function normalizeTokens(raw: readonly RawKuromojiToken[]): ProofreadToken[] {
  return raw.map((tok) => ({
    surface_form: tok.surface_form,
    pos: tok.pos,
    pos_detail_1: tok.pos_detail_1,
    conjugated_form: tok.conjugated_form,
    basic_form: tok.basic_form,
    word_position: tok.word_position,
  }));
}

interface WorkerRequest {
  id: number;
  text: string;
  options: ProofreadOptions;
}

const kuromojiApi =
  (kuromojiModule as unknown as { default?: typeof kuromojiModule }).default ?? kuromojiModule;

let tokenizer: Tokenizer | null = null;
let loadStarted = false;
let latestReq: WorkerRequest | null = null;

async function ensureGzipBuffer(buf: ArrayBuffer): Promise<ArrayBuffer> {
  const bytes = new Uint8Array(buf);
  if (bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) {
    return buf;
  }
  if (typeof CompressionStream === 'undefined') {
    throw new Error('Dictionary not gzipped and CompressionStream unavailable');
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}

function installWorkerDictXhrShim(): void {
  const OriginalXhr = self.XMLHttpRequest;
  class DictSafeXhr {
    responseType = '';
    status = 0;
    statusText = '';
    response: ArrayBuffer | null = null;
    onload: ((this: DictSafeXhr) => void) | null = null;
    onerror: ((this: DictSafeXhr, err: unknown) => void) | null = null;
    private url = '';

    open(_method: string, url: string): void {
      this.url = url;
    }

    send(): void {
      if (!this.url.includes('/dict/') && OriginalXhr) {
        const native = new OriginalXhr();
        native.open('GET', this.url, true);
        native.responseType = this.responseType as XMLHttpRequestResponseType;
        native.onload = () => {
          this.status = native.status;
          this.statusText = native.statusText;
          this.response = native.response as ArrayBuffer;
          this.onload?.();
        };
        native.onerror = (e) => this.onerror?.(e);
        native.send();
        return;
      }

      fetch(this.url)
        .then(async (res) => {
          this.status = res.status;
          this.statusText = res.statusText;
          if (!res.ok) {
            this.onload?.();
            return;
          }
          this.response = await ensureGzipBuffer(await res.arrayBuffer());
          this.onload?.();
        })
        .catch((err) => this.onerror?.(err));
    }
  }
  (self as unknown as { XMLHttpRequest: unknown }).XMLHttpRequest = DictSafeXhr;
}

function runProofread(req: WorkerRequest): void {
  const tokens = tokenizer ? normalizeTokens(tokenizer.tokenize(req.text)) : undefined;
  const issues = proofreadText(req.text, tokens, req.options);
  self.postMessage({
    id: req.id,
    issues,
    analyzerReady: tokenizer !== null,
  });
}

function ensureTokenizer(): void {
  if (loadStarted) return;
  loadStarted = true;
  installWorkerDictXhrShim();
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  const dicPath = `${base}/dict`;
  try {
    kuromojiApi.builder({ dicPath }).build((err, built) => {
      if (err || !built) return;
      tokenizer = built;
      if (latestReq) {
        runProofread(latestReq);
      }
    });
  } catch {
    // Pure rule-based proofreader stays active on fallback
  }
}

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  latestReq = event.data;
  ensureTokenizer();
  runProofread(event.data);
};
