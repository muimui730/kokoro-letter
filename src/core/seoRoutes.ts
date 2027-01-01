import type { MoodId, RecipientId } from './letter';
import { EXTRA_SEO_ROUTES, getOgpImagePath, getSeoMetaExtras, getSeoSlug } from './seoRoutesExtra';

export { getOgpImagePath, getSeoMetaExtras, getSeoSlug };

export type SeoPath =
  | '/'
  | '/partner'
  | '/friend'
  | '/family'
  | '/cheer'
  | '/yoroshiku'
  | '/sorry'
  | '/anniversary'
  | '/parents'
  | '/work'
  | '/birthday'
  | '/soubetsu'
  | '/uchiiwai'
  | '/oshikatsu'
  | '/mother'
  | '/father'
  | '/keiro'
  | '/sotsugyo'
  | '/nengajo'
  | '/omimai';

export interface CuratedSample {
  label: string;
  toName: string;
  title: string;
  body: string;
  psText?: string;
}

export interface SeoRouteMeta {
  path: SeoPath;
  title: string;
  h1: string;
  lead: string;
  defaultRecipient: RecipientId;
  defaultMood: MoodId;
  ogpImage?: string;
  relatedPaths?: SeoPath[];
  curatedSamples?: CuratedSample[];
}

const BASE_SEO_ROUTES: readonly SeoRouteMeta[] = [
  {
    path: '/',
    title: 'こころレター｜3秒で届ける、開くのがうれしいLINE手紙',
    h1: '開いた瞬間、心がほどけるLINE手紙',
    lead: '登録ゼロ・入力ゼロでもOK。宛先と気分を選ぶだけで、封筒から開く特別な手紙をLINE・Xへ届けられます。',
    defaultRecipient: 'partner',
    defaultMood: 'thanks',
  },
  {
    path: '/partner',
    title: '照れずに伝わる「好き」と「ありがとう」— 恋人に贈るデジタル便箋',
    h1: '言えない「ありがとう」を、ふたりの便箋に',
    lead: '普段のトークでは少し照れくさい感謝や労いを、やさしい紙の手ざわり感じる便箋にのせてそのままLINEへ。',
    defaultRecipient: 'partner',
    defaultMood: 'thanks',
  },
  {
    path: '/friend',
    title: '重くならない、ちょっといい「ありがとう」— 友達に送るミニ手紙',
    h1: 'スタンプ以上、長文未満。友達へ贈るミニ手紙',
    lead: '遊んだお礼や話を聞いてくれた感謝を、気負わず笑顔になれるカードデザインで軽やかに届けましょう。',
    defaultRecipient: 'friend',
    defaultMood: 'thanks',
  },
  {
    path: '/family',
    title: '離れていても、あたたかく届く — 家族へ贈るやさしい和紙便箋',
    h1: '照れくさい感謝も、和紙の手紙なら素直に届く',
    lead: '近くても遠くても、普段なかなか口にできない感謝を、大きな文字と見やすい和紙便箋でLINEへ届けます。',
    defaultRecipient: 'family',
    defaultMood: 'thanks',
  },
  {
    path: '/cheer',
    title: '「君なら大丈夫」をまっすぐ届ける — 親友への応援・エール便箋',
    h1: '頑張る親友の背中をそっと押す、応援の手紙',
    lead: '受験・仕事・新しい環境へ向かう親友へ、言葉の温度がそのまま伝わるエールを最短2タップで贈れます。',
    defaultRecipient: 'bestfriend',
    defaultMood: 'cheer',
  },
  {
    path: '/yoroshiku',
    title: '「これからもよろしく」を節目の手紙に — ずっと大切にしたい人へ',
    h1: 'これからも、よろしく。大切な縁を結ぶ手紙',
    lead: '新年・記念日・新生活・ふとした節目に。「これからもよろしくね」の気持ちを封筒付きの手紙で贈れます。',
    defaultRecipient: 'partner',
    defaultMood: 'yoroshiku',
  },
  {
    path: '/sorry',
    title: '素直な「ごめんね」から仲直り — 関係をそっと修復する手紙',
    h1: '言いにくい「ごめんね」を、やさしい便箋にのせて',
    lead: '感情がぶつかったあとも、相手を責めないIメッセージと落ち着いた便箋で歩み寄りのきっかけを届けます。',
    defaultRecipient: 'partner',
    defaultMood: 'sorry',
  },
  {
    path: '/anniversary',
    title: 'ふたりの記念日に残す言葉 — 特別な日を祝うデジタル手紙',
    h1: '大切な記念日を、言葉とデザインでカタチに',
    lead: '交際記念日や結婚記念日、友情の節目に。思い出の余韻が残る縦書き・箔押し風便箋で特別な1通を贈れます。',
    defaultRecipient: 'partner',
    defaultMood: 'anniversary',
  },
  {
    path: '/parents',
    title: '父・母へ照れずに伝える感謝 — 両親に贈る読みやすい和紙手紙',
    h1: 'お父さん・お母さんへ、心があたたまる感謝の便り',
    lead: '母の日・父の日・敬老の日や普段の気遣いに。大きな文字と読みやすい高コントラスト配色でLINEへ届きます。',
    defaultRecipient: 'family',
    defaultMood: 'thanks',
  },
  {
    path: '/work',
    title: '丁寧さと温かさを両立 — 職場の先輩・同僚へ贈る感謝・送別の手紙',
    h1: 'お世話になった先輩・同僚へ贈る、品のあるお礼状',
    lead: '異動・退職・プロジェクトの節目に。敬体・和語調の礼儀正しい文面を整えてそのまま送れるビジネス向け便箋。',
    defaultRecipient: 'colleague',
    defaultMood: 'thanks',
  },
];

export const SEO_ROUTES: readonly SeoRouteMeta[] = [
  ...BASE_SEO_ROUTES,
  ...EXTRA_SEO_ROUTES,
].map((route) => ({
  ...route,
  ...getSeoMetaExtras(route.path),
}));
