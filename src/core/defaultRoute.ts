import type { LetterTemplate } from './letter';
import type { SeoRouteMeta } from './seoRoutes';

export interface RouteBootstrapPayload {
  route: SeoRouteMeta;
  template: LetterTemplate;
}

export const FALLBACK_ROUTE: SeoRouteMeta = {
  path: '/',
  title: 'こころレター',
  h1: 'こころレター',
  lead: '',
  defaultRecipient: 'partner',
  defaultMood: 'thanks',
};

export const FALLBACK_TEMPLATE: LetterTemplate = {
  id: 'partner-thanks',
  recipient: 'partner',
  mood: 'thanks',
  label: '感謝',
  toName: '',
  title: '',
  body: '',
  fromName: '',
  psText: '',
  theme: 'sakura',
  stamp: '感謝',
  initialHash: 't:partner-thanks',
};
