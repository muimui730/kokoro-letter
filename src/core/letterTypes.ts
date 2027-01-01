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
export type AspectRatio = '3:4' | '1:1' | '9:16';
export type FontFamilyId = 'mincho' | 'gothic' | 'handwriting' | 'rounded';
export type TextAlign = 'left' | 'center';
export type WritingMode = 'horizontal' | 'vertical';
export type FrameDecor = 'none' | 'corners' | 'sparkles' | 'dots';
export type EnvelopeColor = 'craft' | 'sakura' | 'navy' | 'sage' | 'ivory';
export type EnvelopeRitual =
  | 'seal'
  | 'mizuhiki'
  | 'hanabira'
  | 'starlight'
  | 'scratch'
  | 'omikuji';

export interface RelayEntry {
  fromName: string;
  message: string;
}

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
  sealMark?: string;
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
  relayEntries?: RelayEntry[];
  initialHash?: string;
}
