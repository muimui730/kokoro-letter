let cachedSegmenter: Intl.Segmenter | null | undefined;

function getGraphemeSegmenter(): Intl.Segmenter | null {
  if (cachedSegmenter !== undefined) {
    return cachedSegmenter;
  }
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    cachedSegmenter = new Intl.Segmenter('ja', { granularity: 'grapheme' });
  } else {
    cachedSegmenter = null;
  }
  return cachedSegmenter;
}

export function countGraphemes(text: string): number {
  if (!text) return 0;
  const segmenter = getGraphemeSegmenter();
  if (!segmenter) {
    return Array.from(text).length;
  }
  let count = 0;
  const iterator = segmenter.segment(text)[Symbol.iterator]();
  while (!iterator.next().done) {
    count += 1;
  }
  return count;
}

export function countBodyGraphemes(text: string): number {
  if (!text) return 0;
  return countGraphemes(text.replace(/\s+/g, ''));
}
