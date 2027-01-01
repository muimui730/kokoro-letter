import type {
  EnvelopeColor,
  EnvelopeRitual,
  FontFamilyId,
  FrameDecor,
  LetterState,
  MoodId,
  PaperShape,
  RecipientId,
  ThemeId,
} from './letterTypes';

export function normalizeRecipientId(value: string): RecipientId | null {
  if (value === 'cheer' || value === 'bestfriend') return 'bestfriend';
  if (value === 'partner' || value === 'friend' || value === 'family' || value === 'colleague') {
    return value;
  }
  return null;
}

export function isMoodId(v: string): v is MoodId {
  return (
    v === 'thanks' || v === 'care' || v === 'cheer' || v === 'birthday' ||
    v === 'season' || v === 'yoroshiku' || v === 'sorry' || v === 'anniversary'
  );
}

export function isPaperShape(v: string): v is PaperShape {
  return (
    v === 'rounded' || v === 'lined' || v === 'washi' || v === 'ribbon' ||
    v === 'goldfoil' || v === 'botanical' || v === 'polaroid' || v === 'airmail' ||
    v === 'kintsugi'
  );
}

export function isFontFamilyId(v: string): v is FontFamilyId {
  return v === 'mincho' || v === 'gothic' || v === 'handwriting' || v === 'rounded';
}

export function isThemeId(v: string): v is ThemeId {
  return v === 'sakura' || v === 'washi' || v === 'midnight' || v === 'mint';
}

export function isFrameDecor(v: string): v is FrameDecor {
  return v === 'none' || v === 'corners' || v === 'sparkles' || v === 'dots';
}

export function isEnvelopeColor(v: string): v is EnvelopeColor {
  return v === 'craft' || v === 'sakura' || v === 'navy' || v === 'sage' || v === 'ivory';
}

export function isEnvelopeRitual(v: string): v is EnvelopeRitual {
  return (
    v === 'seal' ||
    v === 'mizuhiki' ||
    v === 'hanabira' ||
    v === 'starlight' ||
    v === 'scratch' ||
    v === 'omikuji'
  );
}

function clampNum(value: number, min: number, max: number, fallback: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

function pickValid<T extends string>(val: unknown, fallback: T, check: (v: string) => v is T): T {
  if (typeof val === 'string' && check(val)) return val;
  return fallback;
}

function clampPaperStyle(st: LetterState['style']): LetterState['style'] {
  const hexRe = /^#[0-9A-Fa-f]{6}$/;
  const ratio = st.aspectRatio === '1:1' || st.aspectRatio === '9:16' ? st.aspectRatio : '3:4';
  return {
    shape: pickValid(st.shape, 'rounded', isPaperShape),
    bgColor: hexRe.test(st.bgColor) ? st.bgColor : '#FFF8F6',
    aspectRatio: ratio,
    fontFamily: pickValid(st.fontFamily, 'mincho', isFontFamilyId),
    textColor: hexRe.test(st.textColor) ? st.textColor : '#352627',
    fontSize: clampNum(st.fontSize, 14, 28, 16),
    textAlign: st.textAlign === 'center' ? 'center' : 'left',
    writingMode: st.writingMode === 'vertical' ? 'vertical' : 'horizontal',
    frameDecor: pickValid(st.frameDecor, 'none', isFrameDecor),
    envelopeColor: pickValid(st.envelopeColor, 'craft', isEnvelopeColor),
    envelopeRitual: pickValid(st.envelopeRitual, 'seal', isEnvelopeRitual),
    sealMark: st.sealMark ? st.sealMark.trim().slice(0, 2) : undefined,
    lineSpacing: st.lineSpacing === 'relaxed' ? 'relaxed' : 'normal',
  };
}

function clampRelayEntries(entries: LetterState['relayEntries']): LetterState['relayEntries'] {
  if (!entries?.length) return undefined;
  return entries.slice(0, 6).map((r) => ({
    fromName: (r.fromName || 'ゲスト').slice(0, 20),
    message: (r.message || '').slice(0, 120),
  }));
}

export function clampLetterState(state: LetterState): LetterState {
  return {
    templateId: (state.templateId || 'custom').slice(0, 64),
    recipient: normalizeRecipientId(state.recipient) ?? 'partner',
    mood: isMoodId(state.mood) ? state.mood : 'thanks',
    toName: state.toName.slice(0, 60),
    title: state.title.slice(0, 80),
    body: state.body.slice(0, 1200),
    fromName: state.fromName.slice(0, 60),
    psText: (state.psText ?? '').slice(0, 140),
    stamp: (state.stamp || '感謝').slice(0, 4),
    style: clampPaperStyle(state.style),
    stamps: (state.stamps || []).slice(0, 12).map((s) => ({
      id: s.id.slice(0, 32),
      stampId: s.stampId,
      x: clampNum(s.x, 0.06, 0.94, 0.5),
      y: clampNum(s.y, 0.06, 0.94, 0.5),
      scale: clampNum(s.scale, 0.5, 2.0, 1.0),
      rotate: clampNum(s.rotate ?? 0, -45, 45, 0),
    })),
    relayEntries: clampRelayEntries(state.relayEntries),
  };
}

export function buildQuickReplyState(received: LetterState): LetterState {
  const sender = received.fromName.replace(/(?:より|から)$/, '').trim() || '大切なあなた';
  const myName = received.toName.replace(/(?:へ|様|さん)$/, '').trim() || '心をこめて';
  return clampLetterState({
    ...received,
    templateId: 'quick-reply',
    mood: 'thanks',
    toName: `${sender}へ`,
    title: '温かい手紙をありがとう',
    body: '心のこもった手紙をありがとう！開いた瞬間、とても温かい気持ちになりました。\nゆっくり読ませてもらったよ。これからもお互い無理せず、笑顔で過ごそうね。',
    fromName: myName,
    psText: '追伸：お返事はお気遣いなくね！',
    stamp: '感謝',
    initialHash: undefined,
    stamps: [],
  });
}
