import type { StampId } from './stamps';

export type RecipientId = 'partner' | 'friend' | 'family' | 'bestfriend' | 'colleague';
export type MoodId =
  | 'thanks'
  | 'care'
  | 'cheer'
  | 'birthday'
  | 'season'
  | 'yoroshiku'
  | 'sorry'
  | 'anniversary';
export type ThemeId = 'sakura' | 'washi' | 'midnight' | 'mint';
export type PaperShape =
  | 'rounded'
  | 'lined'
  | 'washi'
  | 'ribbon'
  | 'goldfoil'
  | 'botanical'
  | 'polaroid'
  | 'airmail'
  | 'kintsugi';
export type AspectRatio = '3:4' | '1:1';
export type FontFamilyId = 'mincho' | 'gothic' | 'handwriting' | 'rounded';
export type TextAlign = 'left' | 'center';
export type WritingMode = 'horizontal' | 'vertical';
export type FrameDecor = 'none' | 'corners' | 'sparkles' | 'dots';
export type EnvelopeColor = 'craft' | 'sakura' | 'navy' | 'sage' | 'ivory';
export type EnvelopeRitual = 'seal' | 'mizuhiki' | 'hanabira' | 'starlight';

export interface LetterTemplate {
  id: string;
  recipient: RecipientId;
  mood: MoodId;
  label: string;
  toName: string;
  title: string;
  body: string;
  fromName: string;
  psText?: string;
  theme: ThemeId;
  stamp: string;
  initialHash?: string;
}

export interface StampInstance {
  id: string;
  stampId: StampId;
  x: number;
  y: number;
  scale: number;
  rotate?: number;
}

export interface PaperStyle {
  shape: PaperShape;
  bgColor: string;
  aspectRatio: AspectRatio;
  fontFamily: FontFamilyId;
  textColor: string;
  fontSize: number;
  textAlign: TextAlign;
  writingMode: WritingMode;
  frameDecor: FrameDecor;
  envelopeColor: EnvelopeColor;
  envelopeRitual: EnvelopeRitual;
  lineSpacing: 'normal' | 'relaxed';
}

export interface LetterState {
  templateId: string;
  recipient: RecipientId;
  mood: MoodId;
  toName: string;
  title: string;
  body: string;
  fromName: string;
  psText: string;
  stamp: string;
  style: PaperStyle;
  stamps: StampInstance[];
  initialHash?: string;
}

export const RECIPIENTS: readonly { id: RecipientId; label: string }[] = [
  { id: 'partner', label: '恋人' },
  { id: 'friend', label: '友人' },
  { id: 'family', label: '家族' },
  { id: 'bestfriend', label: '親友' },
  { id: 'colleague', label: '同僚・先輩' },
];

export const MOODS: readonly { id: MoodId; label: string }[] = [
  { id: 'thanks', label: '感謝' },
  { id: 'care', label: '労い' },
  { id: 'cheer', label: '応援' },
  { id: 'birthday', label: '誕生日' },
  { id: 'season', label: '季節' },
  { id: 'yoroshiku', label: 'これからも' },
  { id: 'sorry', label: 'ごめんね' },
  { id: 'anniversary', label: '記念日' },
];

const FONT_STACKS: Record<FontFamilyId, string> = {
  mincho: '"Hiragino Mincho ProN", "Yu Mincho", Georgia, serif',
  gothic: '"Hiragino Sans", "Yu Gothic UI", "Meiryo", sans-serif',
  handwriting: '"Klee One", "YuKyokasho", "Hiragino Maru Gothic ProN", cursive, serif',
  rounded: '"Hiragino Maru Gothic ProN", "Yu Gothic UI", "Meiryo", sans-serif',
};

const THEME_DEFAULTS: Record<ThemeId, { bgColor: string; textColor: string; shape: PaperShape; env: EnvelopeColor }> = {
  sakura: { bgColor: '#FFF8F6', textColor: '#352627', shape: 'rounded', env: 'sakura' },
  washi: { bgColor: '#FCF9F2', textColor: '#2F2A22', shape: 'washi', env: 'craft' },
  midnight: { bgColor: '#192236', textColor: '#F4F6FB', shape: 'goldfoil', env: 'navy' },
  mint: { bgColor: '#F4FAF6', textColor: '#203329', shape: 'botanical', env: 'sage' },
};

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
  return v === 'seal' || v === 'mizuhiki' || v === 'hanabira' || v === 'starlight';
}

export function appendPhraseToBody(body: string, phrase: string, position: 'start' | 'end' = 'end'): string {
  const trimmed = body.trim();
  if (!trimmed) return phrase;
  if (trimmed.includes(phrase)) return body;
  return position === 'start' ? `${phrase}\n\n${trimmed}` : `${trimmed}\n${phrase}`;
}

export function getFontStack(fontFamily: FontFamilyId): string {
  return FONT_STACKS[fontFamily] ?? FONT_STACKS.mincho;
}

export function findTemplateByRecipientAndMood(
  templates: readonly LetterTemplate[],
  recipient: RecipientId,
  mood: MoodId
): LetterTemplate {
  return (
    templates.find((item) => item.recipient === recipient && item.mood === mood) ??
    templates.find((item) => item.recipient === recipient) ??
    templates[0]
  );
}

function defaultRitualForTemplate(template: LetterTemplate): EnvelopeRitual {
  if (template.mood === 'anniversary' || template.mood === 'yoroshiku') return 'mizuhiki';
  if (template.theme === 'midnight') return 'starlight';
  if (template.theme === 'sakura') return 'hanabira';
  return 'seal';
}

export function createStateFromTemplate(template: LetterTemplate): LetterState {
  const theme = THEME_DEFAULTS[template.theme] ?? THEME_DEFAULTS.sakura;
  return {
    templateId: template.id,
    recipient: template.recipient,
    mood: template.mood,
    toName: template.toName,
    title: template.title,
    body: template.body,
    fromName: template.fromName,
    psText: template.psText ?? '',
    stamp: template.stamp,
    initialHash: template.initialHash,
    style: {
      shape: theme.shape,
      bgColor: theme.bgColor,
      aspectRatio: '3:4',
      fontFamily: 'mincho',
      textColor: theme.textColor,
      fontSize: 16,
      textAlign: 'left',
      writingMode: 'horizontal',
      frameDecor: 'none',
      envelopeColor: theme.env,
      envelopeRitual: defaultRitualForTemplate(template),
      lineSpacing: 'normal',
    },
    stamps: [],
  };
}

function clampNum(value: number, min: number, max: number, fallback: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

export function clampLetterState(state: LetterState): LetterState {
  const hexRe = /^#[0-9A-Fa-f]{6}$/;
  const st = state.style;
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
    style: {
      shape: isPaperShape(st.shape) ? st.shape : 'rounded',
      bgColor: hexRe.test(st.bgColor) ? st.bgColor : '#FFF8F6',
      aspectRatio: st.aspectRatio === '1:1' ? '1:1' : '3:4',
      fontFamily: isFontFamilyId(st.fontFamily) ? st.fontFamily : 'mincho',
      textColor: hexRe.test(st.textColor) ? st.textColor : '#352627',
      fontSize: clampNum(st.fontSize, 14, 28, 16),
      textAlign: st.textAlign === 'center' ? 'center' : 'left',
      writingMode: st.writingMode === 'vertical' ? 'vertical' : 'horizontal',
      frameDecor: isFrameDecor(st.frameDecor ?? '') ? st.frameDecor : 'none',
      envelopeColor: isEnvelopeColor(st.envelopeColor ?? '') ? st.envelopeColor : 'craft',
      envelopeRitual: isEnvelopeRitual(st.envelopeRitual ?? '') ? st.envelopeRitual : 'seal',
      lineSpacing: st.lineSpacing === 'relaxed' ? 'relaxed' : 'normal',
    },
    stamps: (state.stamps || []).slice(0, 12).map((s) => ({
      id: s.id.slice(0, 32),
      stampId: s.stampId,
      x: clampNum(s.x, 0.06, 0.94, 0.5),
      y: clampNum(s.y, 0.06, 0.94, 0.5),
      scale: clampNum(s.scale, 0.5, 2.0, 1.0),
      rotate: clampNum(s.rotate ?? 0, -45, 45, 0),
    })),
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
