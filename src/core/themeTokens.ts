export interface LetterRenderMetrics {
  canvasWidth: number;
  portraitHeight: number;
  squareHeight: number;
  storyHeight: number;
  maxExpandedHeight: number;
  padX: number;
  padTop: number;
  padBottom: number;
  sealRotateDeg: number;
  sealColor: string;
}

export const THEME_TOKENS: LetterRenderMetrics = {
  canvasWidth: 1080,
  portraitHeight: 1440,
  squareHeight: 1080,
  storyHeight: 1920,
  maxExpandedHeight: 2400,
  padX: 96,
  padTop: 120,
  padBottom: 184,
  sealRotateDeg: -4,
  sealColor: '#C94040',
};

export const SHAPE_TOKENS = {
  ribbonBorder: '#E79CAB',
  ribbonTab: '#E85A71',
  goldfoilOuter: '#C9A24E',
  goldfoilInner: '#DFBE74',
  kintsugiBorder: '#C9A24E',
  kintsugiLine: 'rgba(201, 162, 78, 0.58)',
  botanicalBorder: '#96C4A4',
  botanicalAccent: 'rgba(114, 184, 134, 0.22)',
  polaroidFrame: '#FFFFFF',
  airmailColors: ['#D94A4A', '#FFFFFF', '#3B78C4'] as const,
  cornerAccent: '#C4533E',
  sparkleColor: '#D99E26',
  dotsColor: 'rgba(201, 91, 72, 0.45)',
};

export const VERTICAL_ROTATE_CHARS = new Set(
  Array.from('ー〜～（）()「」『』【】[]…－―＝：；')
);

export const VERTICAL_PUNCT_OFFSET_CHARS = new Set(['、', '。']);

export const KINSOKU_HEAD_CHARS = new Set(
  Array.from('、。！？!?）」』】)ー〜…・')
);
