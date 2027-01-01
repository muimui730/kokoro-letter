import { EXTRA_STAMP_DEFS, type StampPath } from './stampsExtra';

export type { StampPath };

export type StampId =
  | 'bouquet' | 'heart' | 'star' | 'cracker'
  | 'ribbon' | 'teacup' | 'clover' | 'sakura'
  | 'sparkle' | 'envelope' | 'moon' | 'crown'
  | 'butterfly' | 'rainbow' | 'giftbox' | 'cake'
  | 'cat' | 'bear' | 'coffee' | 'music'
  | 'tulip' | 'leaf' | 'diamond' | 'stamp_heart';

export interface StampDef {
  id: StampId;
  label: string;
  paths: readonly StampPath[];
}

const BASE_STAMPS: readonly StampDef[] = [
  {
    id: 'bouquet',
    label: '花束',
    paths: [
      { d: 'M14 26L24 44L34 26Z', fill: '#F3C69F', stroke: '#A66E3E', strokeWidth: 1.5 },
      { d: 'M19 18C19 13 24 10 24 10C24 10 29 13 29 18C29 22 24 25 24 25C24 25 19 22 19 18Z', fill: '#F26B8A' },
      { d: 'M11 21C11 17 15 15 18 17C20 20 18 24 14 24C12 24 11 23 11 21Z', fill: '#FF9EBB' },
      { d: 'M37 21C37 17 33 15 30 17C28 20 30 24 34 24C36 24 37 23 37 21Z', fill: '#FF9EBB' },
      { d: 'M18 33H30L28 36H20Z', fill: '#D9536F' },
    ],
  },
  {
    id: 'heart',
    label: 'ハート',
    paths: [
      { d: 'M24 41C24 41 8 30 8 18C8 12.5 12.5 8 18 8C21.2 8 23.2 9.6 24 11.4C24.8 9.6 26.8 8 30 8C35.5 8 40 12.5 40 18C40 30 24 41 24 41Z', fill: '#E85A71' },
    ],
  },
  {
    id: 'star',
    label: '星',
    paths: [
      { d: 'M24 6L29.5 17.2L41.8 19L32.9 27.6L35 39.8L24 34L13 39.8L15.1 27.6L6.2 19L18.5 17.2Z', fill: '#F7B940', stroke: '#C98A18', strokeWidth: 1.5 },
    ],
  },
  {
    id: 'cracker',
    label: 'クラッカー',
    paths: [
      { d: 'M10 38L20 14L34 28Z', fill: '#F46A56', stroke: '#B53827', strokeWidth: 1.5 },
      { d: 'M29 10L31 16L37 14Z', fill: '#F7C948' },
      { d: 'M36 22L42 20L39 27Z', fill: '#48A9E6' },
      { d: 'M24 8C26 10 26 13 24 15', fill: 'none', stroke: '#F46A56', strokeWidth: 2 },
    ],
  },
  {
    id: 'ribbon',
    label: 'リボン',
    paths: [
      { d: 'M24 24L8 14V34Z', fill: '#F06A8A' },
      { d: 'M24 24L40 14V34Z', fill: '#F06A8A' },
      { d: 'M20 20H28V28H20Z', fill: '#D94368' },
      { d: 'M21 28L16 40L22 36L24 28Z', fill: '#E35678' },
      { d: 'M27 28L32 40L26 36L24 28Z', fill: '#E35678' },
    ],
  },
  {
    id: 'teacup',
    label: 'ティーカップ',
    paths: [
      { d: 'M10 20H34V30C34 35.5 29.5 40 22 40C14.5 40 10 35.5 10 30Z', fill: '#FFF5E6', stroke: '#A67C52', strokeWidth: 2 },
      { d: 'M34 22H38C40.2 22 42 23.8 42 26C42 28.2 40.2 30 38 30H34', fill: 'none', stroke: '#A67C52', strokeWidth: 2 },
      { d: 'M16 14C16 11 19 11 19 8', fill: 'none', stroke: '#D4A373', strokeWidth: 2 },
      { d: 'M24 14C24 11 27 11 27 8', fill: 'none', stroke: '#D4A373', strokeWidth: 2 },
    ],
  },
  {
    id: 'clover',
    label: '四つ葉',
    paths: [
      { d: 'M24 24C18 18 12 12 17 8C21 5 24 11 24 17C24 11 27 5 31 8C36 12 30 18 24 24Z', fill: '#4AA96C' },
      { d: 'M24 24C18 30 12 36 8 31C5 27 11 24 17 24C11 24 5 21 8 17C12 12 18 18 24 24Z', fill: '#57B879' },
      { d: 'M24 24C30 30 36 36 40 31C43 27 37 24 31 24C37 24 43 21 40 17C36 12 30 18 24 24Z', fill: '#57B879' },
      { d: 'M24 24C24 30 24 36 28 42', fill: 'none', stroke: '#3B8A57', strokeWidth: 2.5 },
    ],
  },
  {
    id: 'sakura',
    label: '桜',
    paths: [
      { d: 'M24 8C27 13 27 19 24 23C21 19 21 13 24 8Z', fill: '#F7A8B8' },
      { d: 'M39 19C34 23 28 24 24 23C27 19 33 17 39 19Z', fill: '#F9BAC8' },
      { d: 'M33 37C29 33 26 28 24 23C29 25 33 31 33 37Z', fill: '#F7A8B8' },
      { d: 'M15 37C15 31 19 25 24 23C22 28 19 33 15 37Z', fill: '#F9BAC8' },
      { d: 'M9 19C15 17 21 19 24 23C20 24 14 23 9 19Z', fill: '#F7A8B8' },
    ],
  },
  {
    id: 'sparkle',
    label: 'きらめき',
    paths: [
      { d: 'M24 6L27 20L41 23L27 26L24 40L21 26L7 23L21 20Z', fill: '#F5C443' },
      { d: 'M38 8L39.5 12.5L44 14L39.5 15.5L38 20L36.5 15.5L32 14L36.5 12.5Z', fill: '#F8D974' },
    ],
  },
  {
    id: 'envelope',
    label: 'ミニ封筒',
    paths: [
      { d: 'M8 14H40V36H8Z', fill: '#FFF4EC', stroke: '#D96B52', strokeWidth: 2 },
      { d: 'M8 14L24 27L40 14', fill: 'none', stroke: '#D96B52', strokeWidth: 2 },
      { d: 'M24 31C24 31 20 28 20 25.8C20 24.5 21 23.5 22.2 23.5C23 23.5 23.7 24 24 24.6C24.3 24 25 23.5 25.8 23.5C27 23.5 28 24.5 28 25.8C28 28 24 31 24 31Z', fill: '#E14B4B' },
    ],
  },
  {
    id: 'moon',
    label: '三日月',
    paths: [
      { d: 'M30 8C20 10 13 18 14 28C15 36 22 41 31 40C24 38 20 31 21 23C22 16 25 11 30 8Z', fill: '#F2C14E', stroke: '#C99728', strokeWidth: 1.5 },
    ],
  },
  {
    id: 'crown',
    label: '王冠',
    paths: [
      { d: 'M8 34L11 16L19 24L24 12L29 24L37 16L40 34Z', fill: '#F5C443', stroke: '#B88718', strokeWidth: 1.8 },
      { d: 'M9 36H39V40H9Z', fill: '#D99E26' },
    ],
  },
];

export const STAMPS: readonly StampDef[] = [...BASE_STAMPS, ...(EXTRA_STAMP_DEFS as unknown as readonly StampDef[])];

export function isStampId(value: string): value is StampId {
  return STAMPS.some((s) => s.id === value);
}

export function getStampDef(id: StampId): StampDef {
  return STAMPS.find((s) => s.id === id) ?? STAMPS[0];
}
