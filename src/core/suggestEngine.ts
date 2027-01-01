import type { LetterState, MoodId, RecipientId } from './letter';
import { getMonthlySeasonGreeting } from './suggestPoliteness';
import type {
  DiagnosisTip,
  EpisodeDraftInput,
  LetterBalanceScore,
  PolitenessTier,
} from './suggestTypes';

export type {
  DiagnosisTip,
  EpisodeDraftInput,
  LetterBalanceScore,
  MicroSceneCategory,
  MicroSceneItem,
  PolitenessTier,
} from './suggestTypes';
export {
  convertBodyPoliteness,
  defaultPolitenessForRecipient,
  getMonthlySeasonGreeting,
  POLITENESS_TIERS,
} from './suggestPoliteness';
export { MICRO_SCENES } from './suggestMicroScenes';

const TITLES_BY_MOOD: Record<MoodId, Record<PolitenessTier, readonly string[]>> = {
  thanks: {
    casual: ['いつも本当にありがとう', '伝えたい「ありがとう」', '思い出すたびに感謝だよ'],
    polite: ['心からの感謝を込めて', 'いつもありがとうございます', '日頃の感謝をお伝えしたくて'],
    formal: ['日頃の御礼を申し上げます', '温かなお力添えに感謝申し上げます', '心より御礼申し上げます'],
  },
  care: {
    casual: ['今日もよく頑張ったね', '無理しすぎないでね', 'ほっと一息ついてね'],
    polite: ['どうかご無理なさらずに', '毎日おつかれさまです', '心と体をいたわってね'],
    formal: ['日頃のご尽力への御礼', 'どうかご自愛くださいませ', 'お忙しい折のお見舞い'],
  },
  cheer: {
    casual: ['君ならきっと大丈夫！', 'ずっと味方で応援してるよ', '一歩ずつ、応援してるよ'],
    polite: ['これからの一歩を応援しています', '素敵な挑戦を応援しています', 'いつでも見守っています'],
    formal: ['新天地でのご活躍を祈念いたします', 'さらなる飛躍を応援申し上げます', 'ご健闘を心よりお祈り申し上げます'],
  },
  birthday: {
    casual: ['お誕生日おめでとう！', '最高の一年になりますように', '生まれてきてくれてありがとう'],
    polite: ['お誕生日おめでとうございます', '笑顔あふれる一年を願って', '特別な一日に祝福を込めて'],
    formal: ['お誕生日を心よりお祝い申し上げます', '実り多き一年をご祈念申し上げます', '佳き日を心よりお慶び申し上げます'],
  },
  season: {
    casual: ['季節の変わり目、元気にしてる？', '季節の小さな便り', 'あったかくして過ごしてね'],
    polite: ['季節のご挨拶をお送りします', '穏やかな季節によせて', 'お変わりなくお過ごしですか'],
    formal: ['季節のご挨拶を申し上げます', '時節柄ご自愛のほどお祈り申し上げます', '季節の節目によせて'],
  },
  yoroshiku: {
    casual: ['これからもずっとよろしくね', 'これからも隣で笑おうね', '変わらず大切にしていきたい縁へ'],
    polite: ['これからもよろしくお願いいたします', '変わらぬご縁に感謝して', '末永くよろしくお願いします'],
    formal: ['今後とも変わらぬご厚誼のお願い', '引き続きよろしくお願いいたします', '末永いご縁に感謝申し上げます'],
  },
  sorry: {
    casual: ['素直にごめんねを伝えたくて', '大事な関係だから向き合いたいな', '落ち着いたらまた話そうね'],
    polite: ['先日のことをお詫びしたくて', '素直な気持ちをお伝えします', 'お時間をいただけますと幸いです'],
    formal: ['先日のお詫びと御礼', '誠意をもってお詫び申し上げます', '謹んでお詫び申し上げます'],
  },
  anniversary: {
    casual: ['大切な記念日にありがとう', 'ここまで一緒に来られて嬉しいよ', 'これからも思い出を重ねようね'],
    polite: ['大切な記念日におめでとう', '重ねてきた時間に感謝を込めて', 'これからも素敵な日々を'],
    formal: ['大切な節目をお祝い申し上げます', 'これまでのご縁に深く感謝申し上げます', '今後のさらなるご発展を祈念して'],
  },
};

const PS_SUGGESTIONS: Record<PolitenessTier, readonly string[]> = {
  casual: [
    '追伸：お返事はいらないからね！気持ちだけ受け取ってね。',
    '追伸：落ち着いたタイミングでまたゆっくり話そう！',
    '追伸：今夜あったかくしてぐっすり眠れますように。',
    '追伸：また美味しいものでも食べに行こうね！',
  ],
  polite: [
    '追伸：お返事はお気遣いなく、落ち着かれた時で大丈夫です。',
    '追伸：季節の変わり目ですので、どうかご自愛ください。',
    '追伸：またお会いできる日を楽しみにしております。',
    '追伸：ほんの少しの感謝の気持ちをお送りします。',
  ],
  formal: [
    '追伸：略儀ながら書中をもちまして御礼申し上げます。',
    '追伸：ご返信には及びませんので、ご多忙の折ご無理なさらないでください。',
    '末筆ながら、ますますのご健勝とご活躍をお祈り申し上げます。',
    'お近くにお越しの際は、ぜひお立ち寄りくださいませ。',
  ],
};

export function getTitleSuggestions(
  recipient: RecipientId,
  mood: MoodId,
  tier: PolitenessTier
): readonly string[] {
  const byTier = TITLES_BY_MOOD[mood]?.[tier] ?? TITLES_BY_MOOD.thanks[tier];
  const extra =
    recipient === 'colleague'
      ? 'お世話になっている感謝を込めて'
      : recipient === 'family'
        ? '普段なかなか言えない感謝'
        : 'あなただけに贈る小さな手紙';
  return [...byTier, extra];
}

export function getPsSuggestions(_recipient: RecipientId, tier: PolitenessTier): readonly string[] {
  return PS_SUGGESTIONS[tier] ?? PS_SUGGESTIONS.polite;
}

export function analyzeLetterContext(
  state: LetterState,
  tier: PolitenessTier,
  month: number
): {
  scores: LetterBalanceScore;
  tip: DiagnosisTip;
  seasonal: { label: string; phrase: string };
} {
  const text = `${state.body}\n${state.psText}`;
  const hasGratitude = /(ありがとう|感謝|御礼|助かった|嬉しい)/.test(text);
  const hasSpecificity = state.body.length >= 65 || /(あのとき|先日|いつも|笑顔|言葉|姿)/.test(state.body);
  const hasCare = /(無理|休んで|体調|体|ご自愛|応援|元気)/.test(text);
  const hasClosing = /(よろしく|また|願|応援|返信|お返事)/.test(text) || Boolean(state.psText.trim());

  const scores: LetterBalanceScore = {
    gratitude: hasGratitude ? 95 : 40,
    specificity: hasSpecificity ? 90 : 45,
    care: hasCare ? 90 : 40,
    closing: hasClosing ? 92 : 45,
  };

  const seasonal = getMonthlySeasonGreeting(month, tier);

  if (!hasGratitude) {
    return {
      scores,
      seasonal,
      tip: {
        id: 'add-gratitude',
        axisLabel: '感謝の核を補強',
        message: '「ありがとう」の一言を添えると、手紙全体の温度感がぐっと上がります。',
        actionLabel: '感謝の一文を追加',
        phrase:
          tier === 'formal'
            ? '日頃の温かなお心遣いに、心より御礼申し上げます。'
            : 'いつもそばで気にかけてくれて本当にありがとう。',
        position: 'start',
      },
    };
  }
  if (!hasCare) {
    return {
      scores,
      seasonal,
      tip: {
        id: 'add-care',
        axisLabel: '思いやり＋1',
        message: '相手を気遣うクッション言葉を足すと、受け手の心に余韻が残ります。',
        actionLabel: '労いの言葉を足す',
        phrase:
          tier === 'formal'
            ? 'お忙しい折、どうかご無理をなさいませんようご自愛ください。'
            : '忙しい毎日だと思うけれど、どうか無理しすぎないでね。',
        position: 'end',
      },
    };
  }
  if (!hasClosing) {
    return {
      scores,
      seasonal,
      tip: {
        id: 'add-noburden',
        axisLabel: '返事の負担ゼロ',
        message: '「返信はいらないよ」の一言を加えると、相手の心理的負担が軽くなります。',
        actionLabel: '気楽な結びを追加',
        phrase:
          tier === 'formal'
            ? 'なおご返信には及びませんので、どうぞお気遣いなさらないでください。'
            : 'お返事はお気遣いなくね！気持ちだけ受け取ってもらえたら嬉しいです。',
        position: 'end',
      },
    };
  }
  return {
    scores,
    seasonal,
    tip: {
      id: 'add-season',
      axisLabel: '完成度 ◎・季節感を添える',
      message: '構成バランスが整っています。季節の一言を冒頭に添えるのもおすすめです。',
      actionLabel: `${seasonal.label}の挨拶を追加`,
      phrase: seasonal.phrase,
      position: 'start',
    },
  };
}

export function composeEpisodeParagraph(input: EpisodeDraftInput, tier: PolitenessTier): string {
  const occasion = input.occasion.trim() || '先日の時間';
  const highlight = input.highlight.trim() || 'さりげなく優しく声をかけてくれたこと';
  const wish = input.wish.trim() || 'またゆっくり話そう';

  if (tier === 'formal') {
    return `${occasion}の折には、${highlight}いただき誠にありがとうございました。温かなご配慮に深く感謝申し上げます。これからも${wish}ことができますと幸いです。`;
  }
  if (tier === 'polite') {
    return `${occasion}のとき、${highlight}のがとても印象に残っています。本当にありがとうございました。これからも${wish}くださいね。`;
  }
  return `${occasion}のとき、${highlight}のが本当に嬉しかったよ！改めてありがとう。これからも${wish}ね！`;
}
