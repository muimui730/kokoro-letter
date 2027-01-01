import type {
  EnvelopeColor,
  EnvelopeRitual,
  FontFamilyId,
  LetterState,
  LetterTemplate,
  MoodId,
  PaperShape,
  RecipientId,
  ThemeId,
} from './letterTypes';

export type * from './letterTypes';

export const RECIPIENTS: readonly { id: RecipientId; label: string }[] = [
  { id: 'partner', label: '恋人' },
  { id: 'friend', label: '友人' },
  { id: 'family', label: '家族' },
  { id: 'bestfriend', label: '親友' },
  { id: 'colleague', label: '同僚・先輩' },
];

export const MOODS: readonly { id: MoodId; label: string }[] = [
  { id: 'thanks', label: '感謝' },
  { id: 'care', label: '労い' },
  { id: 'cheer', label: '応援' },
  { id: 'birthday', label: '誕生日' },
  { id: 'season', label: '季節' },
  { id: 'yoroshiku', label: 'これからも' },
  { id: 'sorry', label: 'ごめんね' },
  { id: 'anniversary', label: '記念日' },
];

const FONT_STACKS: Record<FontFamilyId, string> = {
  mincho: '"Hiragino Mincho ProN", "Yu Mincho", Georgia, serif',
  gothic: '"Hiragino Sans", "Yu Gothic UI", "Meiryo", sans-serif',
  handwriting: '"Klee One", "YuKyokasho", "Hiragino Maru Gothic ProN", cursive, serif',
  rounded: '"Hiragino Maru Gothic ProN", "Yu Gothic UI", "Meiryo", sans-serif',
};

const THEME_DEFAULTS: Record<
  ThemeId,
  { bgColor: string; textColor: string; shape: PaperShape; env: EnvelopeColor }
> = {
  sakura: { bgColor: '#FFF8F6', textColor: '#352627', shape: 'rounded', env: 'sakura' },
  washi: { bgColor: '#FCF9F2', textColor: '#2F2A22', shape: 'washi', env: 'craft' },
  midnight: { bgColor: '#192236', textColor: '#F4F6FB', shape: 'goldfoil', env: 'navy' },
  mint: { bgColor: '#F4FAF6', textColor: '#203329', shape: 'botanical', env: 'sage' },
};

export function appendPhraseToBody(
  body: string,
  phrase: string,
  position: 'start' | 'end' = 'end'
): string {
  const trimmed = body.trim();
  if (!trimmed) return phrase;
  if (trimmed.includes(phrase)) return body;
  return position === 'start' ? `${phrase}\n\n${trimmed}` : `${trimmed}\n${phrase}`;
}

export function getFontStack(fontFamily: FontFamilyId): string {
  return FONT_STACKS[fontFamily] ?? FONT_STACKS.mincho;
}

export function findTemplateByRecipientAndMood(
  templates: readonly LetterTemplate[],
  recipient: RecipientId,
  mood: MoodId
): LetterTemplate {
  return (
    templates.find((item) => item.recipient === recipient && item.mood === mood) ??
    templates.find((item) => item.recipient === recipient) ??
    templates[0]
  );
}

function defaultRitualForTemplate(template: LetterTemplate): EnvelopeRitual {
  if (template.mood === 'anniversary' || template.mood === 'yoroshiku') return 'mizuhiki';
  if (template.theme === 'midnight') return 'starlight';
  if (template.theme === 'sakura') return 'hanabira';
  return 'seal';
}

export function createStateFromTemplate(template: LetterTemplate): LetterState {
  const theme = THEME_DEFAULTS[template.theme] ?? THEME_DEFAULTS.sakura;
  return {
    templateId: template.id,
    recipient: template.recipient,
    mood: template.mood,
    toName: template.toName,
    title: template.title,
    body: template.body,
    fromName: template.fromName,
    psText: template.psText ?? '',
    stamp: template.stamp,
    initialHash: template.initialHash,
    style: {
      shape: theme.shape,
      bgColor: theme.bgColor,
      aspectRatio: '3:4',
      fontFamily: 'mincho',
      textColor: theme.textColor,
      fontSize: 16,
      textAlign: 'left',
      writingMode: 'horizontal',
      frameDecor: 'none',
      envelopeColor: theme.env,
      envelopeRitual: defaultRitualForTemplate(template),
      lineSpacing: 'normal',
    },
    stamps: [],
  };
}
