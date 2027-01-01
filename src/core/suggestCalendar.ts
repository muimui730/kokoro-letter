export interface CalendarEvent {
  id: string;
  label: string;
  badge: string;
  month: number;
  day: number;
  sceneIds: readonly string[];
  greeting: string;
}

export const JAPAN_CALENDAR_EVENTS: readonly CalendarEvent[] = [
  {
    id: 'new_year',
    label: 'お正月・新春',
    badge: '新春',
    month: 1,
    day: 1,
    sceneIds: ['season_greeting', 'hisashiburi'],
    greeting: 'あけましておめでとうございます。穏やかで笑顔あふれる一年になりますように。',
  },
  {
    id: 'risshun',
    label: '立春・節分',
    badge: '立春',
    month: 2,
    day: 4,
    sceneIds: ['season_greeting', 'odaijini'],
    greeting: '暦の上では春となりましたが、まだまだ寒い日が続きますね。どうぞ暖かくしてお過ごしください。',
  },
  {
    id: 'valentine',
    label: 'バレンタイン',
    badge: '2/14',
    month: 2,
    day: 14,
    sceneIds: ['surprise', 'oshikatsu'],
    greeting: '日頃の感謝とささやかな気持ちを込めて贈ります。',
  },
  {
    id: 'graduation_equinox',
    label: '卒業・春分',
    badge: '門出',
    month: 3,
    day: 20,
    sceneIds: ['sotsugyo', 'soubetsu'],
    greeting: '春の訪れとともに新しい門出を迎える季節ですね。これまでの頑張りに拍手を贈ります。',
  },
  {
    id: 'sakura_newlife',
    label: '桜・新生活',
    badge: '新生活',
    month: 4,
    day: 5,
    sceneIds: ['hikkoshi', 'sotsugyo'],
    greeting: '桜の便りが届く頃、新しい暮らしが心地よい毎日になりますように。',
  },
  {
    id: 'mothers_day',
    label: '母の日',
    badge: '感謝',
    month: 5,
    day: 10,
    sceneIds: ['parents_day'],
    greeting: 'いつも優しく見守ってくれて本当にありがとう。どうか体に気をつけて過ごしてね。',
  },
  {
    id: 'fathers_day',
    label: '父の日',
    badge: '感謝',
    month: 6,
    day: 20,
    sceneIds: ['parents_day'],
    greeting: 'いつも支えてくれてありがとう。たまにはゆっくり羽を伸ばして休んでね。',
  },
  {
    id: 'tanabata',
    label: '七夕・盛夏',
    badge: '七夕',
    month: 7,
    day: 7,
    sceneIds: ['season_greeting', 'oshikatsu'],
    greeting: '星に願いを込める季節ですね。あなたの毎日が穏やかな光で満たされますように。',
  },
  {
    id: 'obon_zansho',
    label: 'お盆・残暑見舞い',
    badge: '残暑',
    month: 8,
    day: 15,
    sceneIds: ['season_greeting', 'oseibo', 'hisashiburi'],
    greeting: '残暑お見舞い申し上げます。厳しい暑さが続きますので、どうかご自愛ください。',
  },
  {
    id: 'respect_aged',
    label: '敬老の日',
    badge: '敬老',
    month: 9,
    day: 18,
    sceneIds: ['parents_day', 'season_greeting'],
    greeting: 'いつまでも健やかで笑顔あふれる毎日が続きますよう、心よりお祈りしています。',
  },
  {
    id: 'halloween',
    label: 'ハロウィン・深秋',
    badge: '秋',
    month: 10,
    day: 31,
    sceneIds: ['surprise', 'birthday_daily'],
    greeting: '秋の気配が深まる季節ですね。ほっと一息つける楽しい時間がありますように。',
  },
  {
    id: 'year_end_oseibo',
    label: '年末・お歳暮',
    badge: '師走',
    month: 12,
    day: 10,
    sceneIds: ['oseibo', 'season_greeting'],
    greeting: '今年も大変お世話になりました。どうぞお身体に気をつけて良いお年をお迎えください。',
  },
  {
    id: 'christmas',
    label: 'クリスマス',
    badge: 'Xmas',
    month: 12,
    day: 25,
    sceneIds: ['surprise', 'oshikatsu'],
    greeting: 'メリークリスマス！温かく笑顔あふれる素敵なひとときになりますように。',
  },
];

function dayOfYear(month: number, day: number): number {
  const d = new Date(2025, month - 1, day);
  const start = new Date(2025, 0, 1);
  return Math.round((d.getTime() - start.getTime()) / 86_400_000);
}

function circularDayDiff(a: number, b: number): number {
  const diff = Math.abs(a - b);
  return Math.min(diff, 365 - diff);
}

export function getUpcomingSeasonalEvents(
  now: Date = new Date(),
  windowDays = 14
): CalendarEvent[] {
  const todayDoy = dayOfYear(now.getMonth() + 1, now.getDate());
  return JAPAN_CALENDAR_EVENTS.map((event) => ({
    event,
    distance: circularDayDiff(todayDoy, dayOfYear(event.month, event.day)),
  }))
    .filter((entry) => entry.distance <= windowDays)
    .sort((a, b) => a.distance - b.distance)
    .map((entry) => entry.event);
}
