import type { MoodId, RecipientId } from './letter';

export interface PhraseSet {
  openings: readonly string[];
  cares: readonly string[];
  closings: readonly string[];
}

export interface PsychologyRecipeGroup {
  id: 'imessage' | 'gratitude' | 'repair' | 'seasonal' | 'noburden';
  title: string;
  hint: string;
  phrases: readonly string[];
}

export const PSYCHOLOGY_RECIPES: readonly PsychologyRecipeGroup[] = [
  {
    id: 'imessage',
    title: 'Iメッセージ（心理的安全性）',
    hint: '「あなたは〜」ではなく「私は〜と感じた」で素直に伝えます',
    phrases: [
      'あなたのその一言に、私はとても救われました。',
      '一緒に話せると、私は自然と安心した気持ちになります。',
      'あのとき助けてくれて、私は本当に嬉しかったです。',
    ],
  },
  {
    id: 'gratitude',
    title: '承認・感謝（Find-Remind-Bind）',
    hint: '行動だけでなく相手の誠実さや思いやりに光を当てます',
    phrases: [
      '忙しい中でも気にかけてくれる優しさが、本当に素敵だなと思います。',
      '目立たないところでも丁寧に向き合う姿に、いつも励まされています。',
    ],
  },
  {
    id: 'repair',
    title: '関係修復の試み（Repair Attempt）',
    hint: '言い訳せず「関係を大切にしたい意図」を先に示します',
    phrases: [
      '嫌な気持ちにさせてしまいごめんなさい。大切な関係だから向き合いたいです。',
      '少し深呼吸して、また穏やかに話せたら嬉しいなと思っています。',
    ],
  },
  {
    id: 'seasonal',
    title: '時候の挨拶（和語調・漢語調）',
    hint: '季節感のクッションで手紙を柔らかく始めます',
    phrases: [
      '朝夕はめっきり涼しくなり、季節の移ろいを感じる頃となりました。',
      '柔らかな日差しに新しい季節の訪れを感じる今日この頃、いかがお過ごしですか。',
      '新緑の候、ますますご健勝のこととお慶び申し上げます。',
    ],
  },
  {
    id: 'noburden',
    title: '負担ゼロの一言（お返し圧の軽減）',
    hint: '受け手の「返事しなきゃ」という心理的負債を防ぎます',
    phrases: [
      'お返事や気遣いはいらないからね！ただ感謝を伝えたかっただけです。',
      '落ち着いたタイミングで読んでもらえたら十分です。',
    ],
  },
];

const RECIPIENT_PHRASES: Record<RecipientId, PhraseSet> = {
  partner: {
    openings: ['いつもそばにいてくれて、本当にありがとう。', 'ふとした瞬間に、あなたの優しさを思い出します。'],
    cares: ['毎日忙しいと思うけど、無理しすぎないでね。', '今夜はゆっくり休んで、美味しいものを食べようね。'],
    closings: ['これからもずっと、隣で笑い合おうね。', 'いつもあなたの味方でいるよ。ありがとう！'],
  },
  friend: {
    openings: ['この前は楽しい時間をありがとう！', '久しぶりに君の笑顔を思い出して連絡したよ。'],
    cares: ['季節の変わり目だから、体調には気をつけてね。', '頑張りすぎず、自分のペースで過ごしてね。'],
    closings: ['また近いうちにゆっくりごはん行こうね！', 'これからもよろしく！いつもありがとう。'],
  },
  family: {
    openings: ['普段なかなか言えないけれど、いつもありがとう。', '元気に過ごしていますか？感謝を伝えたくて書きました。'],
    cares: ['寒暖差もあるから、体に気をつけて無理しないでね。', 'たまにはゆっくり羽を伸ばして休んでね。'],
    closings: ['また近いうちに顔を見せてゆっくり話そうね。', 'これからも健康で笑顔の毎日になりますように。'],
  },
  bestfriend: {
    openings: ['ずっと頑張っている姿、ちゃんと見ているよ。', '大切な親友へ、心からの気持ちを贈ります。'],
    cares: ['疲れたらいつでも息抜きに付き合うからね。', 'ひとりで抱え込まず、いつでも頼ってね。'],
    closings: ['君ならきっと大丈夫！ずっと応援しているよ！', 'いい報告も愚痴も、いつでも待ってるからね！'],
  },
  colleague: {
    openings: ['平素は温かいお気遣いをいただき、誠にありがとうございます。', 'いつも丁寧にご対応くださり、心より御礼申し上げます。'],
    cares: ['お忙しい折、どうかご無理をなさいませんようご自愛ください。', '連日のご対応、本当にお疲れさまです。'],
    closings: ['今後とも変わらぬご指導のほど、よろしくお願いいたします。', 'ますますのご活躍を心よりお祈り申し上げます。'],
  },
};

const MOOD_PHRASES: Record<MoodId, { care: string; closing: string }> = {
  thanks: { care: 'いつも温かい気遣いを本当にありがとう。', closing: '改めて、いつも本当にありがとう。' },
  care: { care: '今日までよく頑張ったね。どうか肩の力を抜いてね。', closing: '今日はゆっくり自分をいたわってあげてね。' },
  cheer: { care: '積み重ねてきた努力はきっと力になるよ。', closing: 'これからの一歩を心から応援しています！' },
  birthday: { care: '特別な一日が幸せな笑顔でいっぱいになりますように。', closing: '素晴らしい一年になりますように！お誕生日おめでとう！' },
  season: { care: '季節の移り変わりで体調を崩しやすい時期なのでご自愛ください。', closing: 'また季節の美味しいものを一緒に楽しもうね。' },
  yoroshiku: { care: 'これまで一緒に過ごしてきた時間に、心から感謝しています。', closing: 'これからも変わらず、どうぞよろしくね。' },
  sorry: { care: '気持ちを落ち着けて、丁寧に向き合いたいと思っています。', closing: '無理のないタイミングで話せたら嬉しいです。' },
  anniversary: { care: 'これまで重ねてきた大切な時間と笑顔に感謝します。', closing: 'これからも素敵な記念日を重ねていこうね。' },
};

export function getPhraseSuggestions(recipient: RecipientId, mood: MoodId): PhraseSet {
  const base = RECIPIENT_PHRASES[recipient] ?? RECIPIENT_PHRASES.partner;
  const moodExtra = MOOD_PHRASES[mood] ?? MOOD_PHRASES.thanks;
  return {
    openings: base.openings,
    cares: [...base.cares, moodExtra.care],
    closings: [...base.closings, moodExtra.closing],
  };
}
