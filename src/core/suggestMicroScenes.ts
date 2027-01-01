import { getUpcomingSeasonalEvents } from './suggestCalendar';
import type { MicroSceneItem, SeasonalSceneResult } from './suggestTypes';

export const MICRO_SCENES: readonly MicroSceneItem[] = [
  {
    id: 'shigoowa',
    category: 'daily',
    badge: '労い',
    label: 'しごおわ労い',
    title: '今日もおつかれさま！',
    body: '今日も一日本当におつかれさま！忙しい中よく頑張ったね。\n今夜は考え事を横に置いて、好きなものを食べたりゆっくり休んだりしてね。',
    psText: '追伸：お返事はいらないよ！まずはゆっくりしてね。',
    stamp: '労い',
    ritual: 'seal',
  },
  {
    id: 'kanji',
    category: 'daily',
    badge: 'お礼',
    label: '幹事ありがとう',
    title: '素敵な時間と段取りをありがとう',
    body: 'お店選びから連絡まで、みんなのためにたくさん動いてくれて本当にありがとう！\nおかげで気兼ねなく笑える最高の時間になりました。次はこちらにも手伝わせてね。',
    psText: '追伸：本当にお疲れさま！またゆっくり集まろうね。',
    stamp: '感謝',
    ritual: 'hanabira',
  },
  {
    id: 'oshikatsu',
    category: 'daily',
    badge: '推し活',
    label: '推し・存在に感謝',
    title: 'いつも笑顔と元気をありがとう',
    body: '頑張っている姿や届けてくれる言葉に、毎日たくさんの元気と勇気をもらっています。\n大変な日もあると思うけれど、あなたのペースで輝く毎日をこれからも心から応援しています！',
    psText: '追伸：いつも幸せを本当にありがとう！',
    stamp: '応援',
    ritual: 'starlight',
  },
  {
    id: 'odaijini',
    category: 'daily',
    badge: '気遣い',
    label: '体調気遣い・お大事に',
    title: 'どうか無理せずゆっくり休んでね',
    body: '体調はその後どうかな？今は他のことは気にせず、体を休めることだけを一番にしてね。\n元気になったらまたゆっくり話そう。いつでも味方でいるよ。',
    psText: '追伸：返信は元気が戻ってからで大丈夫だからね！',
    stamp: '祈り',
    ritual: 'hanabira',
  },
  {
    id: 'surprise',
    category: 'daily',
    badge: 'お礼',
    label: 'ギフト・サプライズお礼',
    title: '温かい心遣いに胸がいっぱいです',
    body: '素敵なプレゼントと温かい気持ちを本当にありがとう！私を思って選んでくれた時間そのものが何より嬉しかったです。\nこれからもずっと大切にします。',
    psText: '追伸：本当にありがとう！またゆっくり会おうね。',
    stamp: '感謝',
    ritual: 'hanabira',
  },
  {
    id: 'hisashiburi',
    category: 'daily',
    badge: '近況',
    label: '久しぶりの近況連絡',
    title: 'ふと顔が浮かんで手紙を書きました',
    body: 'お元気ですか？毎日が慌ただしく過ぎていく中で、ふと思い出を思い出して連絡しました。\n時間のあるときに、最近のことや近況をまたゆっくり聞かせてもらえたら嬉しいな。',
    psText: '追伸：タイミングの合うときにまたお茶でも行こう！',
    stamp: '便り',
    ritual: 'seal',
  },
  {
    id: 'nakanaori',
    category: 'daily',
    badge: '修復',
    label: '仲直りのきっかけ',
    title: '素直な気持ちを伝えたくて',
    body: '先日は嫌な気持ちにさせてしまい、本当にごめんなさい。大切な関係だからこそ、このまま距離を置きたくなくて書きました。\n気持ちを落ち着けて、また穏やかに向き合えたら嬉しいです。',
    psText: '追伸：ゆっくり考えてからで大丈夫だよ。',
    stamp: '素直',
    ritual: 'seal',
  },
  {
    id: 'birthday_daily',
    category: 'daily',
    badge: '誕生日',
    label: '親しい人への誕生日',
    title: 'お誕生日おめでとう！笑顔の一年に',
    body: 'お誕生日おめでとう！いつも周りまで明るくしてくれる優しさに感謝しています。\n新しく始まる一年が、嬉しい発見と穏やかな笑顔で満たされますように。',
    psText: '追伸：近いうちにささやかなお祝いしようね！',
    stamp: '祝',
    ritual: 'starlight',
  },
  {
    id: 'uchiiwai_baby',
    category: 'milestone',
    badge: '内祝い',
    label: '出産内祝いのお礼',
    title: '温かいお祝いを心より感謝いたします',
    body: 'このたびは心のこもったお祝いをいただき、誠にありがとうございました。新しい家族の誕生を喜んでいただき、胸が熱くなる思いです。\nささやかではございますが、感謝の気持ちをお届けいたします。',
    psText: '',
    stamp: '御礼',
    ritual: 'mizuhiki',
  },
  {
    id: 'kekkon_iwai',
    category: 'milestone',
    badge: '祝福',
    label: '結婚祝い・結婚内祝い',
    title: '末永いお幸せと感謝を込めて',
    body: 'ご結婚誠におめでとうございます。おふたりの新しい門出に心よりお祝い申し上げます。\nこれから始まる日々が、笑顔と温かな絆にあふれた素晴らしい毎日となりますようお祈りしております。',
    psText: '',
    stamp: '寿',
    ritual: 'mizuhiki',
  },
  {
    id: 'soubetsu',
    category: 'milestone',
    badge: '送別',
    label: '退職・異動の送別',
    title: 'これまで本当にありがとうございました',
    body: 'これまで温かいご指導とお力添えをいただき、心より御礼申し上げます。いつも丁寧に向き合ってくださったおかげで、安心して前へ進むことができました。\n新しい環境でのさらなるご活躍を心よりお祈り申し上げます。',
    psText: '',
    stamp: '感謝',
    ritual: 'mizuhiki',
  },
  {
    id: 'sotsugyo',
    category: 'milestone',
    badge: '門出',
    label: '卒業・入学のお祝い',
    title: '新しい春への門出、おめでとう！',
    body: 'ご卒業・ご入学おめでとうございます！これまで積み重ねてきた努力の日々は、これからの道でも大きな力になります。\n新しい季節の出会いと思い出が、実り豊かなものになりますよう応援しています。',
    psText: '追伸：落ち着いたらまた新しい話も聞かせてね！',
    stamp: '祝',
    ritual: 'hanabira',
  },
  {
    id: 'parents_day',
    category: 'milestone',
    badge: '両親',
    label: '父の日・母の日',
    title: 'いつも見守ってくれてありがとう',
    body: 'お父さん・お母さん、いつも本当にありがとう。普段は照れくさくてなかなか伝えられないけれど、どんなときも支えてくれる存在に心から感謝しています。\nどうか体に気をつけて、笑顔の毎日を過ごしてください。',
    psText: '追伸：また近いうちにゆっくり顔を見せに行くね。',
    stamp: '感謝',
    ritual: 'mizuhiki',
  },
  {
    id: 'oseibo',
    category: 'milestone',
    badge: '季節礼',
    label: 'お中元・お歳暮のお礼',
    title: '素敵なお心遣いをありがとうございます',
    body: 'このたびは結構なお品をお送りいただき、誠にありがとうございました。お心遣いに家族一同大変喜んでおります。\n季節の変わり目、どうぞお身体にお気をつけてお過ごしくださいませ。',
    psText: '',
    stamp: '御礼',
    ritual: 'mizuhiki',
  },
  {
    id: 'hikkoshi',
    category: 'milestone',
    badge: '新生活',
    label: '引っ越し・新生活エール',
    title: '新しい暮らしが心地よい毎日になりますように',
    body: '新生活のスタートおめでとう！片付けや手続きで慌ただしい時期だと思うけれど、無理しすぎずにね。\n新しい街と部屋での暮らしが、安心と笑顔にあふれる素敵な場所になりますように。',
    psText: '追伸：落ち着いたら新居のお話もぜひ聞かせてね！',
    stamp: '応援',
    ritual: 'hanabira',
  },
  {
    id: 'season_greeting',
    category: 'milestone',
    badge: '時候',
    label: '季節のご挨拶・近況便り',
    title: '季節の節目によせて',
    body: '季節の移ろいを感じるこの頃、お変わりなくお過ごしでしょうか。\n日々の感謝を改めてお伝えしたく、ささやかなお便りをお送りします。これからも穏やかな日々が続きますようお祈りしています。',
    psText: '',
    stamp: '便り',
    ritual: 'seal',
  },
];

export function filterMicroScenes(
  query: string,
  scenes: readonly MicroSceneItem[] = MICRO_SCENES
): MicroSceneItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return [...scenes];
  }
  const terms = normalized.split(/\s+/).filter(Boolean);
  return scenes.filter((item) => {
    const haystack = `${item.badge} ${item.label} ${item.title} ${item.body}`.toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

export function prioritizeSeasonalMicroScenes(
  scenes: readonly MicroSceneItem[] = MICRO_SCENES,
  now: Date = new Date()
): SeasonalSceneResult {
  const events = getUpcomingSeasonalEvents(now, 14);
  const pinnedSet = new Set<string>();
  for (const event of events) {
    for (const id of event.sceneIds) {
      pinnedSet.add(id);
    }
  }
  const pinned: MicroSceneItem[] = [];
  const rest: MicroSceneItem[] = [];
  for (const scene of scenes) {
    if (pinnedSet.has(scene.id)) {
      pinned.push(scene);
    } else {
      rest.push(scene);
    }
  }
  return {
    items: [...pinned, ...rest],
    pinnedIds: Array.from(pinnedSet),
    activeEventLabels: events.map((e) => e.label),
  };
}
