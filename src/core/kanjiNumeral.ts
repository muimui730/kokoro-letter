const KANJI_DIGITS = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'] as const;

function normalizeAsciiDigits(text: string): string {
  return text.replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0));
}

function toPositionalKanji(numStr: string): string {
  return numStr.replace(/[0-9]/g, (d) => KANJI_DIGITS[Number(d)] ?? d);
}

function toTwoDigitKanji(n: number): string {
  if (n <= 0 || n >= 100) {
    return toPositionalKanji(String(n));
  }
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  const tensPart = tens === 0 ? '' : tens === 1 ? '十' : `${KANJI_DIGITS[tens]}十`;
  const onesPart = ones === 0 ? '' : KANJI_DIGITS[ones];
  return `${tensPart}${onesPart}`;
}

/**
 * 縦書き向けに半角・全角の数字を漢数字へ変換する。
 * - 4桁の西暦 (`2027年` -> `二〇二七年`)
 * - 月・日・時・分・歳・回・人など2桁の数量 (`12日` -> `十二日`, `3月` -> `三月`)
 * - 一般数値 (`15` -> `一五`)
 */
export function convertDigitsToKanjiVertical(text: string): string {
  const normalized = normalizeAsciiDigits(text);
  const withYears = normalized.replace(/(\d{4})(年)/g, (_, y: string, unit: string) => {
    return `${toPositionalKanji(y)}${unit}`;
  });
  const withCounters = withYears.replace(
    /(\d{1,2})(月|日|時|分|歳|才|回|人|枚|本|個|年)/g,
    (_, num: string, unit: string) => `${toTwoDigitKanji(Number(num))}${unit}`
  );
  return withCounters.replace(/\d+/g, (digits) => toPositionalKanji(digits));
}
