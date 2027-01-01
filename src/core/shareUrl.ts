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

export function buildShareIntro(state: LetterState): string {
  const header = state.toName ? `${state.toName}` : 'あなたへ';
  const title = state.title ? `「${state.title}」` : '感謝の手紙';
  return `${header} ${title}を贈ります。`;
}

export function buildShareMessage(state: LetterState, shareUrl: string): string {
  const header = state.toName ? `${state.toName}` : 'あなたへ';
  const title = state.title ? `「${state.title}」` : '感謝の手紙';
  return `${header}\n${title}を贈ります。\n${shareUrl}`;
}

export function buildLineShareHref(state: LetterState, shareUrl: string, isMobile = false): string {
  if (isMobile) {
    return `https://line.me/R/share?text=${encodeURIComponent(buildShareMessage(state, shareUrl))}`;
  }
  return `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(buildShareIntro(state))}`;
}

export function buildXShareHref(state: LetterState, shareUrl: string): string {
  const title = state.title ? `「${state.title}」` : 'LINEで贈る感謝の手紙';
  const text = `${title}｜登録不要・ワンタップで想いを届ける手紙を作りました`;
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`;
}

export function isShareUrlTooLong(url: string): boolean {
  return url.length > URL_MAX_RECOMMENDED_LENGTH;
}
