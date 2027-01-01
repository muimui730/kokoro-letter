import type { LetterState, MoodId, RecipientId } from './letter';
import { getMonthlySeasonGreeting } from './suggestPoliteness';
import { countBodyGraphemes } from './textMetrics';
import type {
  DiagnosisTip,
  EpisodeDraftInput,
  LetterWarmthStatus,
  PolitenessTier,
} from './suggestTypes';

export type {
  DiagnosisTip,
  EpisodeDraftInput,
  LetterWarmthStatus,
  MicroSceneCategory,
  MicroSceneItem,
  PolitenessTier,
} from './suggestTypes';
export {
  convertBodyPoliteness,
  convertBodyToLowPressure,
  defaultPolitenessForRecipient,
  getMonthlySeasonGreeting,
  LOW_PRESSURE_PHRASES,
  POLITENESS_TIERS,
} from './suggestPoliteness';
export {
  filterMicroScenes,
  MICRO_SCENES,
  prioritizeSeasonalMicroScenes,
} from './suggestMicroScenes';
export { getUpcomingSeasonalEvents, type CalendarEvent } from './suggestCalendar';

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
  status: LetterWarmthStatus;
  tip: DiagnosisTip;
  seasonal: { label: string; phrase: string };
} {
  const text = `${state.body}\n${state.psText}`;
  const hasApologyOnly =
    /(すみません|すまない|申し訳|ごめん)/.test(state.body) &&
    !/(ありがとう|感謝|御礼|嬉しい|助かった)/.test(state.body);
  const hasWarmth = /(ありがとう|感謝|御礼|助かった|嬉しい|おめでとう|応援)/.test(text);
  const hasSpecificity =
    countBodyGraphemes(state.body) >= 58 ||
    /(優しさ|気遣い|丁寧|頑張|笑顔|素敵|助けて|気にかけて|支えて|言葉|あのとき)/.test(state.body);
  const hasLowBurden = /(返信|お返事|気遣い|無理|ゆっくり|マイペース|ご自愛|休んで)/.test(text);

  const status: LetterWarmthStatus = { warmth: hasWarmth, specificity: hasSpecificity, lowBurden: hasLowBurden };
  const seasonal = getMonthlySeasonGreeting(month, tier);

  if (hasApologyOnly) {
    return {
      status,
      seasonal,
      tip: {
        id: 'pair-warmth-with-apology',
        axisLabel: '「ありがとう」を重ねる',
        message: '謝罪に温かな感謝を添えると、申し訳なさだけでなく親愛や思いやりが伝わります。',
        actionLabel: '感謝の温かさを添える',
        phrase:
          tier === 'formal'
            ? '温かなお心遣いに、心より感謝申し上げます。'
            : 'いつも優しく向き合ってくれて、本当にありがとう。',
        position: 'end',
      },
    };
  }
  if (!hasSpecificity) {
    return {
      status,
      seasonal,
      tip: {
        id: 'add-other-praising',
        axisLabel: '相手の素敵さに光を当てる',
        message: '「何がどう嬉しかったか」や相手の誠実さをひとこと添えると、心に深く届きます。',
        actionLabel: '優しさを言葉にする',
        phrase:
          tier === 'formal'
            ? 'いつも丁寧に寄り添いお支えくださるお心遣いに、心より感謝しております。'
            : '忙しい中でも気にかけてくれるあなたの優しさに、いつも救われています。',
        position: 'end',
      },
    };
  }
  if ((state.mood === 'birthday' || state.mood === 'anniversary' || state.mood === 'cheer') && !hasWarmth) {
    return {
      status,
      seasonal,
      tip: {
        id: 'add-celebration',
        axisLabel: '嬉しい想いを一緒に喜ぶ',
        message: 'これまでの頑張りや特別な日を一緒に喜ぶ言葉を添えると、幸福感がふくらみます。',
        actionLabel: '祝福の言葉を添える',
        phrase:
          tier === 'formal'
            ? 'これまでのご尽力に敬意を表しますとともに、心よりお祝い申し上げます。'
            : 'ずっと頑張ってきたことを知っているから、私まで本当に嬉しいです！',
        position: 'start',
      },
    };
  }
  if (!hasLowBurden) {
    return {
      status,
      seasonal,
      tip: {
        id: 'add-noburden',
        axisLabel: 'そっと安心感を添える',
        message: '「返事はお気遣いなく」と添えることで、相手がプレッシャーなく受け取れます。',
        actionLabel: '「返信いらないよ」を添える',
        phrase:
          tier === 'formal'
            ? 'なおご返信には及びませんので、どうぞお気遣いなさらないでください。'
            : 'お返事はお気遣いなくね！気持ちだけ受け取ってもらえたら嬉しいです。',
        position: 'end',
      },
    };
  }
  return {
    status,
    seasonal,
    tip: {
      id: 'add-season',
      axisLabel: '心がほどける整った文面です',
      message: '温かさ・具体性・安心感が揃っています。季節の一言を冒頭に添えるのも素敵です。',
      actionLabel: `${seasonal.label}の挨拶を追加`,
      phrase: seasonal.phrase,
      position: 'start',
    },
  };
}

export function composeEpisodeParagraph(input: EpisodeDraftInput, tier: PolitenessTier): string {
  const moment = input.moment.trim() || '先日の時間';
  const kindness = input.kindness.trim() || 'さりげなく優しく寄り添ってくれたこと';
  const feeling = input.feeling.trim() || 'またゆっくりお茶しよう';
  const burdenLine = input.noBurden
    ? tier === 'formal'
      ? ' お忙しい折、ご返信には及びません。'
      : ' お返事は気にせず、ゆっくり読んでね。'
    : '';

  if (tier === 'formal') {
    return `${moment}の折には、${kindness}いただき誠にありがとうございました。温かなお人柄に深く感謝申し上げます。これからも${feeling}ことができますと幸いです。${burdenLine}`.trim();
  }
  if (tier === 'polite') {
    return `${moment}のとき、${kindness}の優しさにとても心強くなりました。本当にありがとうございます。これからも${feeling}くださいね。${burdenLine}`.trim();
  }
  return `${moment}のとき、${kindness}のが本当に嬉しくて救われたよ！いつもありがとう。これからも${feeling}ね！${burdenLine}`.trim();
}
