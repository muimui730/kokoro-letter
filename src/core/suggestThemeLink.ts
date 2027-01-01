import type { PaperStyle } from './letter';

export interface ThemeLinkSuggestion {
  id: string;
  label: string;
  stylePatch: Partial<PaperStyle>;
}

const THEME_LINK_RULES: readonly {
  id: string;
  pattern: RegExp;
  label: string;
  stylePatch: Partial<PaperStyle>;
}[] = [
  {
    id: 'sakura',
    pattern: /(桜|さくら|春|卒業|入学|新生活)/,
    label: '桜・春の便箋＆花びら演出に着せ替える',
    stylePatch: {
      shape: 'rounded',
      bgColor: '#FFF8F6',
      textColor: '#352627',
      envelopeColor: 'sakura',
      envelopeRitual: 'hanabira',
    },
  },
  {
    id: 'starlight',
    pattern: /(夜空|星|星座|七夕|おやすみ)/,
    label: '夜空の便箋＆星降る演出に着せ替える',
    stylePatch: {
      shape: 'goldfoil',
      bgColor: '#192236',
      textColor: '#F4F6FB',
      envelopeColor: 'navy',
      envelopeRitual: 'starlight',
    },
  },
  {
    id: 'celebration',
    pattern: /(結婚|寿|お祝い|内祝い|記念日)/,
    label: '和紙・水引の祝福デザインに着せ替える',
    stylePatch: {
      shape: 'washi',
      bgColor: '#FCF9F2',
      textColor: '#2F2A22',
      envelopeColor: 'ivory',
      envelopeRitual: 'mizuhiki',
    },
  },
  {
    id: 'care',
    pattern: /(体調|お見舞い|お大事に|ゆっくり休んで)/,
    label: 'やさしい和紙＆封蝋デザインに着せ替える',
    stylePatch: {
      shape: 'washi',
      bgColor: '#FCF9F2',
      textColor: '#2F2A22',
      envelopeColor: 'craft',
      envelopeRitual: 'seal',
    },
  },
  {
    id: 'gratitude',
    pattern: /(ありがとう|感謝|御礼)/,
    label: 'ボタニカル便箋＆花びら演出に着せ替える',
    stylePatch: {
      shape: 'botanical',
      bgColor: '#F4FAF6',
      textColor: '#203329',
      envelopeColor: 'sage',
      envelopeRitual: 'hanabira',
    },
  },
];

export function suggestThemeFromText(
  title: string,
  body: string
): ThemeLinkSuggestion | null {
  const combined = `${title}\n${body}`;
  if (!combined.trim()) return null;
  for (const rule of THEME_LINK_RULES) {
    if (rule.pattern.test(combined)) {
      return { id: rule.id, label: rule.label, stylePatch: rule.stylePatch };
    }
  }
  return null;
}

export function isThemeSuggestionApplied(
  style: PaperStyle,
  suggestion: ThemeLinkSuggestion
): boolean {
  const p = suggestion.stylePatch;
  return (
    (!p.shape || style.shape === p.shape) &&
    (!p.bgColor || style.bgColor.toLowerCase() === p.bgColor.toLowerCase()) &&
    (!p.envelopeRitual || style.envelopeRitual === p.envelopeRitual)
  );
}
