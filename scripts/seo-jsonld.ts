import type { SeoPath, SeoRouteMeta } from '../src/core/seoRoutes.ts';

export interface FaqItem {
  question: string;
  answer: string;
}

export const ROUTE_SEO_EXTRA: Record<
  SeoPath,
  { shortLabel: string; description: string; faqs: readonly FaqItem[] }
> = {
  '/': {
    shortLabel: 'ホーム',
    description:
      '登録不要・無料で開いて3秒で送れるLINE手紙メーカー（こころレター）。40種類のテンプレートと24種スタンプ・縦書き・封筒開封演出で想いを届けられます。',
    faqs: [
      { question: '会員登録やアプリのインストールは必要ですか？', answer: 'いいえ、完全無料・登録不要でブラウザからすぐ作成してLINEやXへ送信できます。' },
      { question: '入力した手紙の内容はサーバーに保存されますか？', answer: '保存されません。手紙データはURL自体に圧縮して埋め込まれるため、プライバシーも安心です。' },
      { question: '縦書きや画像保存にも対応していますか？', answer: 'はい。「デザイン・スタンプ」から縦書き切替ができ、1080×1440px PNG画像としても保存できます。' },
    ],
  },
  '/partner': {
    shortLabel: '恋人へ贈る手紙',
    description:
      '彼氏・彼女・パートナーへ日頃の「ありがとう」や労いを届けるデジタル便箋。お返し圧を下げる追伸ヒント付きで、封筒を開ける演出ごとLINEへ送信できます。',
    faqs: [
      { question: '長い文章を書かなくても大丈夫ですか？', answer: '初期テンプレートがすでに入っているため、そのまま送信しても2〜3行だけ書き換えても自然に届きます。' },
      { question: '受け取った相手はアプリが必要ですか？', answer: '不要です。送られたURLを開くだけで、スマートフォンやPCのブラウザ上に封筒と便箋が表示されます。' },
      { question: '夜に送る落ち着いたデザインはありますか？', answer: 'はい。「箔押し風」スタイルや夜空ネイビー背景・書体を自由に選べます。' },
    ],
  },
  '/friend': {
    shortLabel: '友人へ贈る手紙',
    description:
      '遊んだお礼や相談を聞いてくれた感謝、誕生日のお祝いを友人へ気軽に贈れるミニ手紙。スタンプ以上・長文未満の心地よいデザインで即送信できます。',
    faqs: [
      { question: 'カジュアルな文面はありますか？', answer: '友人向けのテンプレートが8つの目的別（感謝・労い・応援・誕生日・季節・これからも・ごめんね・記念日）で用意されています。' },
      { question: 'X（旧Twitter）のDMやポストでも共有できますか？', answer: 'はい。「Xでポスト」や「URLコピー」ボタンから簡単に共有できます。' },
      { question: '文字数に制限はありますか？', answer: '最大1,200文字まで入力できますが、100〜250文字前後がスマホで最も読みやすくおすすめです。' },
    ],
  },
  '/family': {
    shortLabel: '家族へ贈る手紙',
    description:
      '両親・兄弟・家族へ普段言えない感謝や季節の挨拶を届ける無料和紙便箋。WCAG基準の読みやすい配色と大きな文字で、そのままLINEへ送れます。',
    faqs: [
      { question: '年配の家族でも読みやすいですか？', answer: 'はい。コントラスト比4.5:1以上を自動チェックし、文字サイズも14px〜28pxまで調整できます。' },
      { question: '母の日や父の日、誕生日にも使えますか？', answer: 'はい。「誕生日」や「季節」の気分ピルを選んで名前を少し添えるだけで使えます。' },
      { question: '印刷やアルバム保存用に使えますか？', answer: '「画像保存 (PNG)」ボタンで1080×1440pxの高精細画像を保存できるため、印刷やアルバムにも残せます。' },
    ],
  },
  '/cheer': {
    shortLabel: '親友・応援の手紙',
    description:
      '受験や仕事、新しい挑戦へ向かう親友へエールを届ける応援便箋。花束や四つ葉のSVGスタンプ24種を添えて、最短2タップでLINEに送れます。',
    faqs: [
      { question: '受験や転職を控えた親友にも合いますか？', answer: 'はい。「応援」や「労い」のテンプレートがそのまますぐに使えます。' },
      { question: 'スタンプやデコレーションは入れられますか？', answer: 'はい。花束・四つ葉・クラッカーなど24種類のオリジナルSVGスタンプを配置・回転・拡大縮小できます。' },
      { question: '作成後にURLが長くなりすぎませんか？', answer: '本文はLZ圧縮とチェックサム付きで格納され、2,000文字を超える場合はPNG画像送信を自動案内します。' },
    ],
  },
  '/yoroshiku': {
    shortLabel: 'これからもよろしくの手紙',
    description:
      '記念日・新年・新生活や大切な節目に「これからもよろしくね」を届ける専用LINE手紙。5つの相手ピルで恋人・友人・家族・親友・同僚それぞれの文面に切り替えられます。',
    faqs: [
      { question: '恋人だけでなく友人や同僚向けの「これからもよろしく」もありますか？', answer: 'はい。「これからも」を選んだ状態で相手ピルを切り替えると、各関係性に合った敬体・常体の文面に変わります。' },
      { question: '追伸（P.S.）を添えることはできますか？', answer: 'はい。編集パネルの「追伸 (P.S.)」欄に一言入れると、便箋の末尾にやさしい余韻として表示されます。' },
      { question: '受け取った相手にはどう見えますか？', answer: 'まず封筒画面が表示され、タップすると封筒が開いて手紙とデコレーションが現れます。' },
    ],
  },
  '/sorry': {
    shortLabel: '仲直り・ごめんねの手紙',
    description:
      '面と向かって言いづらい「ごめんね」を、相手を責めず大切に思う気持ちを伝える仲直り手紙。送信前に誤字や口調の校正チェックも使えます。',
    faqs: [
      { question: '重くなりすぎず素直に謝るコツはありますか？', answer: '「心に響く一言」タブの「すれ違いをそっとほどく」や「『返信いらないよ』の安心感」フレーズを1タップで挿入できます。' },
      { question: '相手へのプレッシャーを減らせますか？', answer: '「返信は落ち着いたタイミングで大丈夫」などの追伸が初期設定されており、相手の心理的負担を抑えます。' },
      { question: '誤字や口調の混在をチェックできますか？', answer: 'はい。ローカル形態素解析ワーカーが重複入力や誤字を自動検出し、ワンタップ修正を提案します。' },
    ],
  },
  '/anniversary': {
    shortLabel: '記念日の手紙',
    description:
      '交際記念日や結婚記念日、友情の記念日を祝う特別なデジタル手紙。ポラロイド風・箔押し風フレームや縦書きモードで、思い出に残る1通を作れます。',
    faqs: [
      { question: '記念日らしい特別感のあるデザインはありますか？', answer: '「箔押し風」「金継ぎ和紙」「ポラロイド」「リボン枠」など9種類の便箋スタイルと四隅飾りを選べます。' },
      { question: '正方形サイズにしてSNSやアルバムに残せますか？', answer: 'はい。デザイン設定から「正方形 1:1 (1080×1080px)」へ切り替えて画像保存できます。' },
      { question: '封筒の色も変えられますか？', answer: 'はい。クラフト・さくら・ネイビー・セージ・アイボリーの5色から選べます。' },
    ],
  },
  '/parents': {
    shortLabel: '両親へ贈る感謝の手紙',
    description:
      'お父さん・お母さんへ日頃の感謝や季節の気遣いを贈る和紙手紙。視認性の高い明朝体・大きめフォントと縦書き対応で、スマホでも心地よく読めます。',
    faqs: [
      { question: '縦書きにして和風の手紙にできますか？', answer: 'はい。「デザイン・スタンプ」の「文字」タブから「縦書き」へ1タップで切り替えられます。' },
      { question: '文字を大きくして読みやすくできますか？', answer: '14px〜28pxまで調整でき、コントラスト不足時は自動補正ボタンが表示されます。' },
      { question: 'LINE以外の方法で渡すこともできますか？', answer: 'URLコピーやPNG画像保存ができるため、メールや家族グループLINEにも送れます。' },
    ],
  },
  '/work': {
    shortLabel: '同僚・先輩への感謝状',
    description:
      '職場の同僚・先輩・お世話になった方へ送別・お礼・季節のご挨拶を届けるビジネス対応手紙。礼儀正しい敬体と時候の挨拶フレーズを収録しています。',
    faqs: [
      { question: '目上の人に送っても失礼にならない文面ですか？', answer: 'はい。「同僚・先輩」カテゴリでは敬体（です・ます調）に統一し、追伸（P.S.）を省いた礼儀正しい構成を採用しています。' },
      { question: '時候の挨拶を簡単に入れられますか？', answer: '「ことばアシスト」の季節アドバイスや「心に響く一言」タブの季節フレーズを1タップで追加できます。' },
      { question: '送別カードとして画像保存して共有できますか？', answer: 'はい。エアメール風や和紙風のデザインで1080×1440px PNGを書き出して共有できます。' },
    ],
  },
};

export function getRouteExtra(route: SeoRouteMeta) {
  return ROUTE_SEO_EXTRA[route.path];
}

export function buildWebAppJsonLd(route: SeoRouteMeta, siteUrl: string): Record<string, unknown> {
  const cleanOrigin = siteUrl.replace(/\/$/, '');
  const url = `${cleanOrigin}${route.path === '/' ? '/' : route.path}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'kokoro-letter (こころレター / LINE手紙)',
    url,
    applicationCategory: 'CommunicationApplication',
    operatingSystem: 'All',
    inLanguage: 'ja',
    description: getRouteExtra(route).description,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' },
  };
}

export function buildFaqJsonLd(route: SeoRouteMeta): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: getRouteExtra(route).faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
}

export function buildBreadcrumbJsonLd(route: SeoRouteMeta, siteUrl: string): Record<string, unknown> {
  const cleanOrigin = siteUrl.replace(/\/$/, '');
  const items = [{ '@type': 'ListItem', position: 1, name: 'こころレター', item: `${cleanOrigin}/` }];
  if (route.path !== '/') {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: getRouteExtra(route).shortLabel,
      item: `${cleanOrigin}${route.path}`,
    });
  }
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items };
}
