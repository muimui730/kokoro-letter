import type { EnvelopeRitual } from './letter';

export type PolitenessTier = 'casual' | 'polite' | 'formal';
export type MicroSceneCategory = 'daily' | 'milestone';

export interface MicroSceneItem {
  id: string;
  category: MicroSceneCategory;
  badge: string;
  label: string;
  title: string;
  body: string;
  psText: string;
  stamp: string;
  ritual: EnvelopeRitual;
}

export interface LetterWarmthStatus {
  warmth: boolean;
  specificity: boolean;
  lowBurden: boolean;
}

export interface DiagnosisTip {
  id: string;
  axisLabel: string;
  message: string;
  actionLabel: string;
  phrase: string;
  position: 'start' | 'end';
}

export interface EpisodeDraftInput {
  moment: string;
  kindness: string;
  feeling: string;
  noBurden: boolean;
}

export interface SeasonalSceneResult {
  items: MicroSceneItem[];
  pinnedIds: string[];
  activeEventLabels: string[];
}
