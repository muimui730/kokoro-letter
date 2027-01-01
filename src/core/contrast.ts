interface Rgb {
  r: number;
  g: number;
  b: number;
}

export function hexToRgb(hex: string): Rgb | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9A-Fa-f]{6}$/.test(clean)) {
    return null;
  }
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function channelLuminance(c8: number): number {
  const s = c8 / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function getRelativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) {
    return 1;
  }
  return (
    0.2126 * channelLuminance(rgb.r) +
    0.7152 * channelLuminance(rgb.g) +
    0.0722 * channelLuminance(rgb.b)
  );
}

export function getContrastRatio(bgHex: string, fgHex: string): number {
  const l1 = getRelativeLuminance(bgHex);
  const l2 = getRelativeLuminance(fgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function isContrastReadable(bgHex: string, fgHex: string): boolean {
  return getContrastRatio(bgHex, fgHex) >= 4.5;
}

export function suggestReadableTextColor(bgHex: string): string {
  const darkInk = '#231F20';
  const lightInk = '#FFFFFF';
  const darkRatio = getContrastRatio(bgHex, darkInk);
  const lightRatio = getContrastRatio(bgHex, lightInk);
  return darkRatio >= lightRatio ? darkInk : lightInk;
}
