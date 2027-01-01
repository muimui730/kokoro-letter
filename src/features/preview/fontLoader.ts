import { withBase } from '../../core/basePath';

interface FontSlice {
  file: string;
  range: string;
}

const KLEE_SLICES: readonly FontSlice[] = [
  {
    file: '/fonts/klee-one-jp-1.woff2',
    range:
      'U+20, U+3001-3002, U+3041-307F, U+3081-308F, U+3091-3093, U+309D-309E, U+30A1-30E1, U+30E3-30ED, U+30EF-30F0, U+30F2-30F4, U+30FB-30FE, U+FF0C, U+FF0E',
  },
  {
    file: '/fonts/klee-one-jp-2.woff2',
    range:
      'U+21-22, U+27-2A, U+2C-3B, U+3F, U+41-4D, U+4F-5D, U+61-7B, U+7D, U+2013-2014, U+201C-201D, U+203C, U+2049, U+65E5, U+6708, U+70B9',
  },
  {
    file: '/fonts/klee-one-jp-3.woff2',
    range:
      'U+4E, U+A0, U+3000, U+300C-300D, U+4E00, U+4E0A, U+4E2D, U+4E8B, U+4EBA, U+4F1A, U+5165, U+5168, U+5185, U+51FA, U+5206, U+5229, U+524D, U+52D5, U+5408, U+554F, U+5831, U+5834, U+5927, U+5B9A, U+5E74, U+5F0F, U+60C5, U+65B0, U+65B9, U+6642, U+6700, U+672C, U+682A, U+6B63, U+6C17, U+7121, U+751F, U+7528, U+753B, U+76EE, U+793E, U+884C, U+898B, U+8A18, U+9593, U+95A2, U+FF01, U+FF08-FF09',
  },
  {
    file: '/fonts/klee-one-jp-4.woff2',
    range:
      'U+A9, U+3010-3011, U+30E2, U+4E0B, U+4ECA, U+4ED6, U+4ED8, U+4F53, U+4F5C, U+4F7F, U+53D6, U+540D, U+54C1, U+5730, U+5916, U+5B50, U+5C0F, U+5F8C, U+624B, U+6570, U+6587, U+6599, U+691C, U+696D, U+6CD5, U+7269, U+7279, U+7406, U+767A-767B, U+77E5, U+7D04, U+7D22, U+8005, U+80FD, U+81EA, U+8868, U+8981, U+89A7, U+901A, U+9023, U+90E8, U+91D1, U+9332, U+958B, U+96C6, U+9AD8, U+FF1A, U+FF1F',
  },
  {
    file: '/fonts/klee-one-jp-5.woff2',
    range:
      'U+7C, U+3080, U+4EE5, U+5148, U+516C, U+521D, U+5225, U+529B, U+52A0, U+53EF, U+56DE, U+56FD, U+5909, U+591A, U+5B66, U+5B9F, U+5BB6, U+5BFE, U+5E73, U+5E83, U+5EA6, U+5F53, U+6027, U+610F, U+6210, U+6240, U+660E, U+66F4, U+66F8, U+6709, U+6771, U+697D, U+69D8, U+6A5F, U+6C34, U+6CBB, U+73FE, U+756A, U+7684, U+771F, U+793A, U+7F8E, U+898F, U+8A2D, U+8A71, U+8FD1, U+9078, U+9577, U+96FB, U+FF5E',
  },
  {
    file: '/fonts/klee-one-jp-6.woff2',
    range:
      'U+3E, U+3005, U+4E0D, U+4E88, U+4ECB, U+4EE3, U+4EF6, U+4FDD, U+4FE1, U+500B, U+50CF, U+5186, U+5316, U+53D7, U+540C, U+544A, U+54E1, U+5728, U+58F2, U+5973, U+5B89, U+5C71, U+5E02, U+5E97, U+5F15, U+5FC3, U+5FDC, U+601D, U+611B, U+611F, U+671F, U+6728, U+6765, U+683C, U+6B21, U+6CE8, U+6D3B, U+6D77, U+7530, U+7740, U+7ACB, U+7D50, U+826F, U+8F09, U+8FBC, U+9001, U+9053, U+91CE, U+9762, U+98DF',
  },
];

const STYLE_ATTR = 'data-kokoro-handwriting';
let loadPromise: Promise<void> | null = null;

function buildFontFaceCss(familyName: string): string {
  return KLEE_SLICES.map(
    (s) =>
      `@font-face{font-family:'${familyName}';font-style:normal;font-weight:400;font-display:swap;src:url('${withBase(s.file)}') format('woff2');unicode-range:${s.range};}`
  ).join('\n');
}

export function loadHandwritingFont(): Promise<void> {
  if (typeof document === 'undefined') return Promise.resolve();
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    if (!document.head.querySelector(`style[${STYLE_ATTR}]`)) {
      const styleEl = document.createElement('style');
      styleEl.setAttribute(STYLE_ATTR, '1');
      styleEl.textContent = [
        buildFontFaceCss('KokoroHandwriting'),
        buildFontFaceCss('Klee One'),
      ].join('\n');
      document.head.appendChild(styleEl);
    }

    if (typeof document.fonts !== 'undefined' && typeof document.fonts.load === 'function') {
      try {
        await Promise.allSettled([
          document.fonts.load('400 16px "KokoroHandwriting"', 'あいう感謝'),
          document.fonts.load('400 16px "Klee One"', 'あいう感謝'),
        ]);
      } catch {
        // Fallback to system handwriting stack if font loading is unavailable
      }
    }
  })();

  return loadPromise;
}
