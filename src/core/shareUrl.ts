import type { LetterState } from './letter';

export const DEFAULT_SITE_URL = 'https://muimui730.github.io/kokoro-letter';
export const URL_MAX_RECOMMENDED_LENGTH = 2000;

export type HashExtract =
  | { mode: 'none' }
  | { mode: 't'; templateId: string }
  | { mode: 'd'; payload: string }
  | { mode: 'legacy'; token: string };

export function extractHashState(hash: string): HashExtract {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!raw) {
    return { mode: 'none' };
  }
  for (const part of raw.split('&')) {
    if (part.startsWith('t=')) {
      const templateId = decodeURIComponent(part.slice(2).trim());
      return templateId ? { mode: 't', templateId } : { mode: 'none' };
    }
    if (part.startsWith('d=')) {
      const payload = part.slice(2).trim();
      return payload ? { mode: 'd', payload } : { mode: 'none' };
    }
    if (part.startsWith('l=')) {
      const token = part.slice(2).trim();
      return token ? { mode: 'legacy', token } : { mode: 'none' };
    }
  }
  return { mode: 'none' };
}

export function buildLetterShareUrl(origin: string, pathname: string, encodedToken: string): string {
  const cleanOrigin = origin.replace(/\/$/, '');
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (encodedToken.startsWith('t:')) {
    return `${cleanOrigin}${cleanPath}#t=${encodeURIComponent(encodedToken.slice(2))}`;
  }
  return `${cleanOrigin}${cleanPath}#d=${encodedToken}`;
}

export type TeaserPresetId = 'none' | 'gentle' | 'secret' | 'thanks';

export interface ShareTextOptions {
  teaser?: TeaserPresetId;
  includeHashtag?: boolean;
}

export const TEASER_PRESETS: readonly { id: TeaserPresetId; label: string; text: string }[] = [
  { id: 'none', label: 'ひと言なし', text: '' },
  { id: 'gentle', label: 'そっと開いてね', text: '時間があるときに、そっと開いてね。' },
  { id: 'secret', label: 'ひみつの手紙', text: 'ふたりだけの小さな手紙を書きました。' },
  { id: 'thanks', label: 'ありがとうを添えて', text: 'いつもありがとうの気持ちを込めて。' },
];

export function getTeaserText(teaser: TeaserPresetId = 'none'): string {
  return TEASER_PRESETS.find((p) => p.id === teaser)?.text ?? '';
}

export function buildShareIntro(state: LetterState, options?: ShareTextOptions): string {
  const header = state.toName ? `${state.toName}` : 'あなたへ';
  const title = state.title ? `「${state.title}」` : '感謝の手紙';
  const teaserText = getTeaserText(options?.teaser);
  const base = `${header} ${title}を贈ります。`;
  return teaserText ? `${teaserText} ${base}` : base;
}

export function buildShareMessage(
  state: LetterState,
  shareUrl: string,
  options?: ShareTextOptions
): string {
  const header = state.toName ? `${state.toName}` : 'あなたへ';
  const title = state.title ? `「${state.title}」` : '感謝の手紙';
  const teaserText = getTeaserText(options?.teaser);
  const lines = teaserText
    ? [teaserText, header, `${title}を贈ります。`, shareUrl]
    : [header, `${title}を贈ります。`, shareUrl];
  return lines.join('\n');
}

export function buildLineShareHref(
  state: LetterState,
  shareUrl: string,
  isMobile = false,
  options?: ShareTextOptions
): string {
  if (isMobile) {
    return `https://line.me/R/share?text=${encodeURIComponent(buildShareMessage(state, shareUrl, options))}`;
  }
  return `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(buildShareIntro(state, options))}`;
}

export function buildXShareHref(
  state: LetterState,
  shareUrl: string,
  options?: ShareTextOptions
): string {
  const title = state.title ? `「${state.title}」` : 'LINEで贈る感謝の手紙';
  const teaserText = getTeaserText(options?.teaser);
  const head = teaserText ? `${teaserText} ${title}` : `${title}｜登録不要・ワンタップで想いを届ける手紙を作りました`;
  const text = options?.includeHashtag ? `${head} #こころレター` : head;
  return `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`;
}

export function isShareUrlTooLong(url: string): boolean {
  return url.length > URL_MAX_RECOMMENDED_LENGTH;
}
