export interface StampPath {
  d: string;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
}

export const EXTRA_STAMP_DEFS = [
  {
    id: 'butterfly',
    label: '蝶',
    paths: [
      { d: 'M24 24C16 12 6 12 8 22C10 28 18 27 24 24Z', fill: '#9EC5F8' },
      { d: 'M24 24C32 12 42 12 40 22C38 28 30 27 24 24Z', fill: '#9EC5F8' },
      { d: 'M24 25C18 27 11 33 15 38C19 41 23 32 24 25Z', fill: '#C5DCFA' },
      { d: 'M24 25C30 27 37 33 33 38C29 41 25 32 24 25Z', fill: '#C5DCFA' },
      { d: 'M23 16H25V35H23Z', fill: '#4A5D7A' },
    ],
  },
  {
    id: 'rainbow',
    label: '虹',
    paths: [
      { d: 'M8 34A16 16 0 0 1 40 34', fill: 'none', stroke: '#F06A78', strokeWidth: 3.5 },
      { d: 'M12 34A12 12 0 0 1 36 34', fill: 'none', stroke: '#F7C948', strokeWidth: 3.5 },
      { d: 'M16 34A8 8 0 0 1 32 34', fill: 'none', stroke: '#5BB5E5', strokeWidth: 3.5 },
    ],
  },
  {
    id: 'giftbox',
    label: 'ギフト',
    paths: [
      { d: 'M10 20H38V40H10Z', fill: '#FCE1E4', stroke: '#D9536F', strokeWidth: 1.8 },
      { d: 'M8 15H40V21H8Z', fill: '#F7B7C4', stroke: '#D9536F', strokeWidth: 1.8 },
      { d: 'M22 15H26V40H22Z', fill: '#D9536F' },
      { d: 'M24 15C18 15 15 10 19 8C22 7 24 11 24 15Z', fill: '#D9536F' },
      { d: 'M24 15C30 15 33 10 29 8C26 7 24 11 24 15Z', fill: '#D9536F' },
    ],
  },
  {
    id: 'cake',
    label: 'ケーキ',
    paths: [
      { d: 'M10 24H38V40H10Z', fill: '#FFF2DC', stroke: '#B87C4C', strokeWidth: 1.8 },
      { d: 'M10 24C14 29 18 29 24 24C30 29 34 29 38 24Z', fill: '#F7A8B8' },
      { d: 'M22 12H26V24H22Z', fill: '#F26B8A' },
      { d: 'M24 7C26 9 26 11 24 12C22 11 22 9 24 7Z', fill: '#F7B940' },
    ],
  },
  {
    id: 'cat',
    label: 'ねこ',
    paths: [
      { d: 'M12 18L15 8L21 15H27L33 8L36 18C38 22 38 35 24 37C10 35 10 22 12 18Z', fill: '#F8E3CE', stroke: '#8C6A4E', strokeWidth: 1.8 },
      { d: 'M18 24A2 2 0 1 1 18 24.1Z', fill: '#3E2F26' },
      { d: 'M30 24A2 2 0 1 1 30 24.1Z', fill: '#3E2F26' },
      { d: 'M22 28L24 30L26 28', fill: 'none', stroke: '#D96B6B', strokeWidth: 2 },
    ],
  },
  {
    id: 'bear',
    label: 'くま',
    paths: [
      { d: 'M12 14A5 5 0 1 1 18 10', fill: '#D9B18C', stroke: '#7A5638', strokeWidth: 1.6 },
      { d: 'M36 14A5 5 0 1 0 30 10', fill: '#D9B18C', stroke: '#7A5638', strokeWidth: 1.6 },
      { d: 'M12 24A12 12 0 1 1 36 24A12 12 0 1 1 12 24Z', fill: '#E6C29F', stroke: '#7A5638', strokeWidth: 1.6 },
      { d: 'M18 28A6 5 0 1 1 30 28A6 5 0 1 1 18 28Z', fill: '#FFF4E6' },
    ],
  },
  {
    id: 'coffee',
    label: 'コーヒー',
    paths: [
      { d: 'M13 18H33L31 38H15Z', fill: '#FFF9F0', stroke: '#8C5E3C', strokeWidth: 2 },
      { d: 'M11 14H35V18H11Z', fill: '#C98A5B' },
      { d: 'M16 25H30V31H16Z', fill: '#B67B48' },
    ],
  },
  {
    id: 'music',
    label: '音符',
    paths: [
      { d: 'M20 12L36 8V30', fill: 'none', stroke: '#5C6AC4', strokeWidth: 3 },
      { d: 'M20 12V34', fill: 'none', stroke: '#5C6AC4', strokeWidth: 3 },
      { d: 'M12 34A4.5 3.5 0 1 1 21 34A4.5 3.5 0 1 1 12 34Z', fill: '#5C6AC4' },
      { d: 'M28 30A4.5 3.5 0 1 1 37 30A4.5 3.5 0 1 1 28 30Z', fill: '#5C6AC4' },
    ],
  },
  {
    id: 'tulip',
    label: 'チューリップ',
    paths: [
      { d: 'M14 14C14 23 18 28 24 28C30 28 34 23 34 14L29 19L24 12L19 19Z', fill: '#F26B7A' },
      { d: 'M24 28V42', fill: 'none', stroke: '#4AA96C', strokeWidth: 3 },
      { d: 'M24 37C18 37 15 33 15 30C19 30 23 33 24 37Z', fill: '#57B879' },
    ],
  },
  {
    id: 'leaf',
    label: '葉っぱ',
    paths: [
      { d: 'M10 36C10 20 22 10 38 10C38 26 28 38 10 36Z', fill: '#6CC088', stroke: '#3B8A57', strokeWidth: 1.8 },
      { d: 'M10 36C18 28 26 20 34 14', fill: 'none', stroke: '#3B8A57', strokeWidth: 2 },
    ],
  },
  {
    id: 'diamond',
    label: '宝石',
    paths: [
      { d: 'M14 12H34L42 22L24 40L6 22Z', fill: '#A8DCFA', stroke: '#4A90C2', strokeWidth: 1.8 },
      { d: 'M6 22H42', fill: 'none', stroke: '#4A90C2', strokeWidth: 1.6 },
      { d: 'M16 12L24 40L32 12', fill: 'none', stroke: '#4A90C2', strokeWidth: 1.4 },
    ],
  },
  {
    id: 'stamp_heart',
    label: '消印ハート',
    paths: [
      { d: 'M8 24A16 16 0 1 1 40 24A16 16 0 1 1 8 24Z', fill: 'none', stroke: '#C95B48', strokeWidth: 2.2 },
      { d: 'M24 32C24 32 16 26 16 21C16 18 18.2 16 20.8 16C22.4 16 23.5 17 24 18C24.5 17 25.6 16 27.2 16C29.8 16 32 18 32 21C32 26 24 32 24 32Z', fill: '#C95B48' },
    ],
  },
  {
    id: 'no_return_ticket',
    label: 'お返しおやすみ券',
    paths: [
      { d: 'M6 15H42V21A3 3 0 0 0 42 27V33H6V27A3 3 0 0 0 6 21Z', fill: '#FFF4E2', stroke: '#C87D55', strokeWidth: 2 },
      { d: 'M14 21H34M14 27H28', stroke: '#8C4D30', strokeWidth: 2 },
    ],
  },
] as const;
