import type { RecipientId } from './letter';
import type { PolitenessTier } from './suggestTypes';

export const POLITENESS_TIERS: readonly { id: PolitenessTier; label: string }[] = [
  { id: 'casual', label: 'タメ口・親しい' },
  { id: 'polite', label: '丁寧・やわらか' },
  { id: 'formal', label: '目上・ビジネス' },
];

export function defaultPolitenessForRecipient(recipient: RecipientId): PolitenessTier {
  if (recipient === 'colleague') return 'formal';
  if (recipient === 'family') return 'polite';
  return 'casual';
}

const REPLACEMENTS: Record<PolitenessTier, readonly [RegExp, string][]> = {
  casual: [
    [/申し訳ございません/g, 'ごめんね'],
    [/申し訳ありません/g, 'ごめんね'],
    [/ごめんなさい/g, 'ごめんね'],
    [/心より御礼申し上げます/g, '本当にありがとう'],
    [/誠にありがとうございます/g, '本当にありがとう'],
    [/ありがとうございます/g, 'ありがとう'],
    [/よろしくお願いいたします/g, 'よろしくね'],
    [/よろしくお願いします/g, 'よろしくね'],
    [/していただけますと幸いです/g, 'してくれたら嬉しいな'],
    [/してくださいね/g, 'してね'],
    [/ご自愛ください/g, '体調に気をつけてね'],
    [/でございます/g, 'だよ'],
    [/ですね([。！\n]|$)/g, 'だね$1'],
    [/ですよ([。！\n]|$)/g, 'だよ$1'],
    [/でした([。！\n]|$)/g, 'だったよ$1'],
  ],
  polite: [
    [/申し訳ございません/g, 'ごめんなさい'],
    [/ごめんね/g, 'ごめんなさい'],
    [/心より御礼申し上げます/g, 'ありがとうございます'],
    [/誠にありがとうございます/g, '本当にありがとうございます'],
    [/本当にありがとう(?!ござ)/g, '本当にありがとうございます'],
    [/ありがとう(?!ござ)/g, 'ありがとうございます'],
    [/よろしくお願いいたします/g, 'よろしくお願いします'],
    [/よろしくね/g, 'よろしくお願いします'],
    [/してくれたら嬉しいな/g, 'していただけると嬉しいです'],
    [/してね([。！\n]|$)/g, 'してくださいね$1'],
    [/体調に気をつけてね/g, 'お身体に気をつけてくださいね'],
    [/でございます/g, 'です'],
    [/だね([。！\n]|$)/g, 'ですね$1'],
    [/だよ([。！\n]|$)/g, 'ですよ$1'],
    [/だったよ([。！\n]|$)/g, 'でした$1'],
  ],
  formal: [
    [/ごめんね/g, '申し訳ございません'],
    [/ごめんなさい/g, '申し訳ございません'],
    [/本当にありがとうございます/g, '誠にありがとうございます'],
    [/本当にありがとう(?!ござ)/g, '誠にありがとうございます'],
    [/ありがとう(?!ござ)/g, 'ありがとうございます'],
    [/よろしくね/g, 'よろしくお願いいたします'],
    [/よろしくお願いします/g, 'よろしくお願いいたします'],
    [/してくれたら嬉しいな/g, 'していただけますと幸いです'],
    [/してね([。！\n]|$)/g, 'いただけますと幸いです$1'],
    [/してくださいね/g, 'いただけますと幸いです'],
    [/体調に気をつけてね/g, 'どうかご自愛ください'],
    [/お身体に気をつけてくださいね/g, 'どうかご自愛ください'],
    [/だよ([。！\n]|$)/g, 'でございます$1'],
    [/ですね([。！\n]|$)/g, 'ですね$1'],
    [/ですよ([。！\n]|$)/g, 'でございます$1'],
    [/だったよ([。！\n]|$)/g, 'でございました$1'],
  ],
};

export function convertBodyPoliteness(body: string, target: PolitenessTier): string {
  let out = body;
  for (const [pattern, replacement] of REPLACEMENTS[target]) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

const LOW_PRESSURE_REPLACEMENTS: readonly [RegExp, string][] = [
  [/頑張ってください/g, 'ご自身のペースで過ごしてくださいね'],
  [/頑張って/g, '自分のペースで過ごしてね'],
  [/がんばって/g, '自分のペースで過ごしてね'],
  [/早く元気になって/g, 'ゆっくり休んでね'],
  [/お返事待って(?:ます|います|るよ|るね)/g, 'お返事はお気遣いなく、お時間のあるときに読んでくださいね'],
  [/返信(?:ください|してね|待ってるよ)/g, 'お返事はお気遣いなく大丈夫です'],
  [/無理して/g, '無理せず'],
  [/絶対/g, 'きっと'],
];

export const LOW_PRESSURE_PHRASES: readonly string[] = [
  'お返事はお気遣いなく、お時間のあるときに読んでね。',
  '返信は不要ですので、気持ちだけ受け取っていただけたら嬉しいです。',
  'どうか無理せず、自分のペースで過ごしてね。',
  '落ち着いたタイミングでふと思い出してもらえたら十分です。',
];

export function convertBodyToLowPressure(body: string): string {
  let out = body;
  for (const [pattern, replacement] of LOW_PRESSURE_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

const SEASONAL_BY_MONTH: Record<number, { label: string; warm: string; formal: string }> = {
  1: { label: '1月・新春', warm: '新しい一年が、笑顔あふれる素敵な年になりますように。', formal: '本年も変わらぬご厚誼を賜りますようお願い申し上げます。' },
  2: { label: '2月・余寒', warm: 'まだまだ寒い日が続くけれど、暖かくして過ごしてね。', formal: '余寒なお厳しき折、どうかご自愛くださいますようお祈り申し上げます。' },
  3: { label: '3月・春めく頃', warm: '少しずつ春の気配を感じる頃だね。環境の変化に無理しすぎないでね。', formal: '日増しに暖かさを感じる頃となりましたが、いかがお過ごしでしょうか。' },
  4: { label: '4月・新緑の春', warm: '新しい季節のスタート、応援しているよ！', formal: '桜花爛漫の候、新しい門出に心よりお慶び申し上げます。' },
  5: { label: '5月・爽やかな季節', warm: '新緑が気持ちいい季節だね。息抜きしながら過ごそうね。', formal: '薫風さわやかな好季節、ますますご清栄のこととお慶び申し上げます。' },
  6: { label: '6月・梅雨の折', warm: '雨の日も多いけれど、気分転換しながら無理なく過ごしてね。', formal: '梅雨の候、鬱陶しい日が続きますがご健勝にてお過ごしのことと存じます。' },
  7: { label: '7月・盛夏', warm: '暑さが本格的になってきたね。水分と休憩をしっかりとってね！', formal: '盛夏の候、猛暑の折からくれぐれもご自愛ください。' },
  8: { label: '8月・晩夏', warm: '暑い毎日だけど、少しでも涼しく心地よい時間がありますように。', formal: '残暑厳しき折、夏のお疲れが出ませんようご自愛くださいませ。' },
  9: { label: '9月・初秋', warm: '少しずつ過ごしやすい風になってきたね。季節の変わり目に気をつけてね。', formal: '初秋の候、朝夕はめっきり凌ぎやすくなってまいりました。' },
  10: { label: '10月・秋本番', warm: '過ごしやすい秋だね。美味しいものや景色を楽しめる季節になりますように。', formal: '秋冷の候、実り多き季節となりましたがますますご活躍のことと存じます。' },
  11: { label: '11月・晩秋', warm: '朝晩ぐっと冷えてきたね。体調に気をつけて暖かくしてね。', formal: '向寒の候、日脚もめっきり短くなりましたがご健勝にお過ごしでしょうか。' },
  12: { label: '12月・師走', warm: '今年もあと少し！年末の忙しさの中で、ほっと一息つける時間を作ってね。', formal: '師走の候、何かとご多忙の折とは存じますがよいお年をお迎えください。' },
};

export function getMonthlySeasonGreeting(
  month: number,
  tier: PolitenessTier
): { label: string; phrase: string } {
  const safeMonth = month >= 1 && month <= 12 ? month : 1;
  const entry = SEASONAL_BY_MONTH[safeMonth] ?? SEASONAL_BY_MONTH[1];
  return {
    label: entry.label,
    phrase: tier === 'formal' ? entry.formal : entry.warm,
  };
}
