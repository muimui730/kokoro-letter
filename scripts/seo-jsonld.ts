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
  '/birthday': {
    shortLabel: '誕生日のお祝い手紙',
    description:
      '友人・恋人・家族・同僚へ贈る無料の誕生日LINE手紙。名前を入れるだけで封筒から開くバースデーカードが完成し、そのままLINEやXへ届けられます。',
    faqs: [
      { question: '誕生日メッセージが思いつかなくても作れますか？', answer: 'はい。友人・恋人・家族・職場向けの厳選文例を1タップでエディタへ反映してすぐ送れます。' },
      { question: 'バースデーカードとして画像保存もできますか？', answer: 'はい。高精細PNG画像（3:4・1:1・9:16）として保存し、LINEやInstagramストーリーにも共有できます。' },
    ],
  },
  '/soubetsu': {
    shortLabel: '送別・異動・退職の手紙',
    description:
      '退職・異動・転職する先輩や同僚へ贈る送別メッセージ便箋。敬体テンプレートとミニ寄せ書きリレー機能で、温かい門出の言葉を届けられます。',
    faqs: [
      { question: '複数人で寄せ書きのように送ることはできますか？', answer: 'はい。URL追記型のミニ寄せ書きリレー機能を使えば、最大6名まで順番にメッセージを添えて贈れます。' },
      { question: '目上の先輩や上司にも使える敬体文面はありますか？', answer: 'はい。失礼のない敬体と落ち着いた和紙・エアメール便箋を初期設定しています。' },
    ],
  },
  '/uchiiwai': {
    shortLabel: '内祝い・お礼の挨拶状',
    description:
      '出産内祝い・結婚内祝い・快気祝いのお礼を品よく伝える無料デジタル挨拶状。ギフト発送のお知らせやLINEでのお礼報告にそのまま使えます。',
    faqs: [
      { question: '出産・結婚など内祝いの種類別文例はありますか？', answer: 'はい。出産内祝い・結婚内祝い・快気祝いの厳選文例を1タップで切り替えられます。' },
      { question: '親戚や年配の方にも見やすいデザインですか？', answer: 'はい。和紙便箋と明朝体・大きめフォントで、スマートフォンでも上品に読みやすく表示されます。' },
    ],
  },
  '/oshikatsu': {
    shortLabel: '推し活・ファンレター',
    description:
      '推しへの感謝やライブの感想、記念日のお祝いを彩る無料デジタルファンレター。推しカラーの背景やスタンプでX（旧Twitter）や画像投稿に最適です。',
    faqs: [
      { question: '推しカラーに便箋や背景色を変えられますか？', answer: 'はい。「デザイン・スタンプ」から背景色・文字色・スタンプ24種を自由に組み合わせられます。' },
      { question: 'X（旧Twitter）に画像として投稿できますか？', answer: 'はい。1タップで1080×1440pxまたは正方形1:1のPNG画像を保存してそのまま投稿できます。' },
    ],
  },
  '/mother': {
    shortLabel: '母の日の手紙',
    description:
      'お母さんへ照れずに「ありがとう」を贈れる無料の母の日LINE手紙。大きな文字とやさしいさくら・和紙便箋で、離れて暮らす母にもすぐ届きます。',
    faqs: [
      { question: 'スマホ操作に不慣れな母でも開けますか？', answer: 'はい。アプリのインストールやログインは一切不要で、LINEに届いたURLをタップするだけで開けます。' },
      { question: '義母向けの丁寧な文面もありますか？', answer: 'はい。厳選文例3選から実母向け・遠方の母向け・義母向けの敬体文面を1タップで選べます。' },
    ],
  },
  '/father': {
    shortLabel: '父の日の手紙',
    description:
      'お父さんへ普段言えない感謝と労いを届ける無料の父の日LINE手紙。落ち着いたネイビーや和紙の便箋で、気負わず贈れるメッセージが3秒で作れます。',
    faqs: [
      { question: '短くて照れくさくない父の日メッセージはありますか？', answer: 'はい。感謝と体調を気遣う簡潔なテンプレートが用意されており、一言だけ書き換えて贈れます。' },
      { question: '父の日のギフトに添えてURLや画像を送れますか？', answer: 'はい。LINE送信・URLコピー・PNG画像保存のすべてに無料で対応しています。' },
    ],
  },
  '/keiro': {
    shortLabel: '敬老の日の手紙',
    description:
      'おじいちゃん・おばあちゃんへ元気と感謝を届ける敬老の日LINE手紙。大きな文字サイズとWCAG基準の高コントラスト和紙便箋で安心して読めます。',
    faqs: [
      { question: '文字を大きくして読みやすくできますか？', answer: 'はい。最大28pxまで文字サイズを拡大でき、コントラスト不足時は自動補正も案内します。' },
      { question: '縦書きの和風手紙にできますか？', answer: 'はい。「デザイン・スタンプ」から縦書きと和紙デザインへ1タップで切り替えられます。' },
    ],
  },
  '/sotsugyo': {
    shortLabel: '卒業祝い・卒業メッセージ',
    description:
      'クラスメイト・部活の仲間・先輩・恩師へ贈る卒業メッセージ手紙。さくら便箋と花びら開封演出で、大切な門出の思い出をLINEで届けられます。',
    faqs: [
      { question: '先生や先輩など相手別に文例を切り替えられますか？', answer: 'はい。友人・先輩・恩師向けの厳選文例3選を1タップでエディタへ反映できます。' },
      { question: '卒業記念に画像としてアルバム保存できますか？', answer: 'はい。高解像度PNG画像で保存できるため、思い出のアルバムやSNSにも残せます。' },
    ],
  },
  '/nengajo': {
    shortLabel: 'デジタル年賀状・新年の挨拶',
    description:
      '住所を知らない相手にもLINEで届く無料デジタル年賀状。和紙便箋・縦書き・水引の開封演出で、心のこもった新年のご挨拶を作成できます。',
    faqs: [
      { question: '何人に送っても無料ですか？', answer: 'はい。作成回数や送信人数に制限はなく、登録不要・完全無料で利用できます。' },
      { question: '友人向けと職場向けの年賀状を切り替えられますか？', answer: 'はい。厳選文例や相手ピルを切り替えるだけで、カジュアルな挨拶から敬体の謹賀新年まで即座に整います。' },
    ],
  },
  '/omimai': {
    shortLabel: 'お見舞い・気遣いの手紙',
    description:
      '体調を崩した方や療養中の大切な人へ「無理しないでね」をそっと届けるお見舞いLINE手紙。「返信いらないよ」の追伸付きで相手の負担を抑えます。',
    faqs: [
      { question: '相手に返信の負担をかけずに送れますか？', answer: 'はい。「返信は気にしないでね」といった安心感ある追伸（P.S.）を初期設定しているため気遣いが伝わります。' },
      { question: '落ち着いたやさしい色合いの便箋はありますか？', answer: 'はい。目にやさしい和紙・ミント・アイボリーの便箋と穏やかな配色を選べます。' },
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
