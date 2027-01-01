import * as lzModule from 'lz-string';
import { createStateFromTemplate, type LetterState, type LetterTemplate } from './letter';
import { clampLetterState } from './letterGuards';
import { applyTemplateDelta, buildTemplateDelta } from './serializerDelta';
import {
  decodeLegacyTokenToState,
  deserializeV2Payload,
  serializeV2Payload,
} from './serializerLegacy';
import { extractHashState } from './shareUrl';

export { decodeLegacyTokenToState };

const lz: typeof lzModule =
  typeof lzModule.compressToEncodedURIComponent === 'function'
    ? lzModule
    : (lzModule as unknown as { default: typeof lzModule }).default;

export const URL_MAX_RECOMMENDED_LENGTH = 2000;

export type DeserializeResult =
  | { ok: true; state: LetterState }
  | { ok: false; reason: string };

export function fnv1a32Hex(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function serializeLetterState(
  state: LetterState,
  templates?: readonly LetterTemplate[]
): string {
  const safe = clampLetterState(state);
  const baseTpl = templates?.find((item) => item.id === safe.templateId);
  if (baseTpl) {
    const diff = buildTemplateDelta(safe, baseTpl);
    if (diff === null) {
      return `t:${baseTpl.id}`;
    }
    const deltaCompressed = lz.compressToEncodedURIComponent(
      JSON.stringify([3, baseTpl.id, diff])
    );
    return `${deltaCompressed}.${fnv1a32Hex(deltaCompressed)}`;
  }

  const compressed = lz.compressToEncodedURIComponent(JSON.stringify(serializeV2Payload(safe)));
  return `${compressed}.${fnv1a32Hex(compressed)}`;
}

export function resolveTemplateToken(
  templateId: string,
  templates: readonly LetterTemplate[]
): DeserializeResult {
  const found = templates.find((item) => item.id === templateId);
  if (!found) {
    return { ok: false, reason: 'unknown_template' };
  }
  return { ok: true, state: createStateFromTemplate(found) };
}

export function deserializeLetterState(
  payload: string,
  templates?: readonly LetterTemplate[]
): DeserializeResult {
  if (!payload || payload.length > 12000) return { ok: false, reason: 'empty_or_too_long' };
  const dotIdx = payload.lastIndexOf('.');
  if (dotIdx <= 0 || dotIdx === payload.length - 1) return { ok: false, reason: 'missing_checksum' };

  const compressed = payload.slice(0, dotIdx);
  const checksum = payload.slice(dotIdx + 1);
  if (fnv1a32Hex(compressed) !== checksum) return { ok: false, reason: 'checksum_mismatch' };

  try {
    const raw = lz.decompressFromEncodedURIComponent(compressed);
    if (!raw) return { ok: false, reason: 'decompress_failed' };
    const parsed: unknown = JSON.parse(raw);

    if (
      Array.isArray(parsed) &&
      parsed[0] === 3 &&
      typeof parsed[1] === 'string' &&
      typeof parsed[2] === 'object' &&
      parsed[2] !== null
    ) {
      const baseTpl = templates?.find((item) => item.id === parsed[1]);
      if (!baseTpl) return { ok: false, reason: 'unknown_template' };
      const restoredDelta = applyTemplateDelta(baseTpl, parsed[2] as Record<string, unknown>);
      return restoredDelta
        ? { ok: true, state: restoredDelta }
        : { ok: false, reason: 'invalid_enum' };
    }

    const v2State = deserializeV2Payload(parsed);
    return v2State ? { ok: true, state: v2State } : { ok: false, reason: 'invalid_shape_or_enum' };
  } catch {
    return { ok: false, reason: 'parse_error' };
  }
}

export function hydrateHashToState(
  hash: string,
  templates: readonly LetterTemplate[]
): DeserializeResult | null {
  const extracted = extractHashState(hash);
  if (extracted.mode === 'none') return null;
  if (extracted.mode === 't') return resolveTemplateToken(extracted.templateId, templates);
  if (extracted.mode === 'd') return deserializeLetterState(extracted.payload, templates);
  const legacy = decodeLegacyTokenToState(extracted.token);
  return legacy ? { ok: true, state: legacy } : { ok: false, reason: 'legacy_invalid' };
}
