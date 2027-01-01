import type { EnvelopeColor, EnvelopeRitual, FontFamilyId, FrameDecor, PaperShape } from './letter';

export const PAPER_SHAPES: readonly { id: PaperShape; label: string }[] = [
  { id: 'rounded', label: '角丸カード' },
  { id: 'lined', label: '罫線便箋' },
  { id: 'washi', label: '和紙風' },
  { id: 'ribbon', label: 'リボン枠' },
  { id: 'goldfoil', label: '箔押し風' },
  { id: 'botanical', label: 'ボタニカル' },
  { id: 'polaroid', label: 'ポラロイド' },
  { id: 'airmail', label: 'エアメール' },
  { id: 'kintsugi', label: '金継ぎ和紙' },
];

export const PASTEL_PRESETS: readonly string[] = [
  '#FFF8F6', '#FCF9F2', '#F4FAF6', '#F2F6FF', '#FFF5E8',
  '#FBF2FA', '#F0F9FA', '#FEFCE8', '#F5F3FF', '#E9EFEA',
  '#F7E4E1', '#F4ECE2', '#EEF2F6', '#192236',
];

export const FONT_FAMILIES: readonly { id: FontFamilyId; label: string }[] = [
  { id: 'mincho', label: '明朝体' },
  { id: 'gothic', label: 'ゴシック体' },
  { id: 'handwriting', label: '手書き風' },
  { id: 'rounded', label: '丸ゴシック' },
];

export const FRAME_DECORS: readonly { id: FrameDecor; label: string }[] = [
  { id: 'none', label: 'なし' },
  { id: 'corners', label: '四隅飾り' },
  { id: 'sparkles', label: 'きらめき' },
  { id: 'dots', label: '水玉縁' },
];

export const ENVELOPE_COLORS: readonly { id: EnvelopeColor; label: string; hex: string }[] = [
  { id: 'craft', label: 'クラフト', hex: '#E9C2AC' },
  { id: 'sakura', label: 'さくら', hex: '#F6CED6' },
  { id: 'navy', label: 'ネイビー', hex: '#2A3A5B' },
  { id: 'sage', label: 'セージ', hex: '#BDD4C3' },
  { id: 'ivory', label: 'アイボリー', hex: '#F3EDE2' },
];

export const ENVELOPE_RITUALS: readonly { id: EnvelopeRitual; label: string; desc: string }[] = [
  { id: 'seal', label: '封蝋の封筒', desc: '王道のワックスシール' },
  { id: 'mizuhiki', label: '水引をほどく', desc: '紅白・金の水引演出' },
  { id: 'hanabira', label: '花ひらく便り', desc: '花びらが舞う演出' },
  { id: 'starlight', label: '星あかりの便り', desc: '夜空のきらめき演出' },
];
