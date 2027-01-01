import type { LetterTemplate } from './letter';
import type { SeoRouteMeta } from './seoRoutes';

export interface RouteBootstrapPayload {
  route: SeoRouteMeta;
  template: LetterTemplate;
}

export const FALLBACK_ROUTE: SeoRouteMeta = {
  path: '/',
  title: 'こころレター｜3秒で届ける、開くのがうれしいLINE手紙',
  h1: '開いた瞬間、心がほどけるLINE手紙',
  lead: '登録ゼロ・入力ゼロでもOK。宛先と気分を選ぶだけで、封筒から開く特別な手紙をLINE・Xへ届けられます。',
  defaultRecipient: 'partner',
  defaultMood: 'thanks',
};

export const FALLBACK_TEMPLATE: LetterTemplate = {
  id: 'partner-thanks',
  recipient: 'partner',
  mood: 'thanks',
  label: '日頃の感謝',
  toName: 'いつもそばにいてくれるあなたへ',
  title: '毎日を優しくしてくれてありがとう',
  body: '普段は照れくさくて言葉にできないけれど、忙しい日でもあなたの笑顔や一言にいつも救われています。\n\nこれからも無理をしすぎず、美味しいものを食べながら一緒に季節を重ねていこうね。いつも本当にありがとう。',
  fromName: 'あなたより',
  psText: '追伸：落ち着いたらまたゆっくりお茶しようね。',
  theme: 'sakura',
  stamp: '感謝',
  initialHash: 't:partner-thanks',
};
