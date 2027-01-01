import { getSeoMetaExtras, type SeoRouteMeta } from '../../core/seoRoutes';

export interface FaqDisplayItem {
  question: string;
  answer: string;
}

interface SeoFaqSectionProps {
  route: SeoRouteMeta;
  allRoutes: readonly SeoRouteMeta[];
  faqs: readonly FaqDisplayItem[];
  basePath?: string;
}

const COMPARE_ROWS: readonly { feature: string; kokoro: string; chat: string; paper: string }[] = [
  { feature: '登録・アプリ不要 / 完全無料', kokoro: '◎ 登録ゼロ・完全無料', chat: '△ アカウント必須', paper: '× 便箋・切手代が必要' },
  { feature: 'サーバー保存・追跡なし', kokoro: '◎ URL内完結で安心', chat: '△ クラウド保存あり', paper: '◎ 手元のみ' },
  { feature: '封筒の開封演出・便箋デザイン', kokoro: '◎ 6種の開封演出付き', chat: '× テキスト羅列のみ', paper: '◎ 紙の特別感' },
  { feature: 'URLだけで今すぐ届く', kokoro: '◎ LINE・Xへ3秒送信', chat: '◎ 即時送信', paper: '× 郵送に数日かかる' },
  { feature: '縦書き・高画質PNG保存', kokoro: '◎ 1タップで画像保存', chat: '× 非対応', paper: '△ スキャンが必要' },
];

const SEO_INLINE_CSS = `
.seo-block{margin-top:26px;padding-top:22px;border-top:1px solid #e4d8ca}
.seo-sub{margin:0 0 12px;font-size:13px;color:#655b55}
.sample-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.sample-card{background:#fff;border:1px solid #e4d8ca;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:8px;box-shadow:0 2px 8px rgba(42,30,20,.04)}
.sample-card__tag{align-self:flex-start;font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;background:#fceae4;color:#963322}
.sample-card__title{margin:0;font-size:14px;font-weight:800;color:#27221f}
.sample-card__body{margin:0;font-size:12px;color:#655b55;line-height:1.55;white-space:pre-line;flex:1}
.curated-sample-btn{border:1px solid #c4533e;background:#fff8f6;color:#963322;border-radius:999px;padding:8px 12px;font-size:12px;font-weight:800;cursor:pointer;min-height:38px}
.curated-sample-btn:hover{background:#c4533e;color:#fff}
.related-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}
.related-card{display:block;text-decoration:none;background:#fff;border:1px solid #e4d8ca;border-radius:12px;padding:12px 14px;color:#27221f;transition:border-color .14s ease,transform .14s ease}
.related-card:hover{border-color:#c4533e;transform:translateY(-1px)}
.related-card__title{display:block;font-size:13px;font-weight:800;color:#963322;margin-bottom:4px}
.related-card__lead{display:block;font-size:12px;color:#655b55;line-height:1.45}
.compare-wrap{overflow-x:auto;background:#fff;border:1px solid #e4d8ca;border-radius:14px}
.compare-table{width:100%;border-collapse:collapse;font-size:13px;min-width:520px}
.compare-table th,.compare-table td{padding:10px 12px;border-bottom:1px solid #eee5da;text-align:left}
.compare-table th{background:#faf6f0;font-weight:800;color:#27221f}
.compare-table .col-kokoro{background:#fff8f6;color:#963322;font-weight:800}
@media(max-width:780px){.sample-grid{grid-template-columns:1fr}}
`;

export function SeoFaqSection({ route, allRoutes, faqs, basePath = '' }: SeoFaqSectionProps) {
  const cleanBase = basePath.replace(/\/$/, '');
  const toHref = (p: string): string => {
    if (!cleanBase) return p;
    return p === '/' ? `${cleanBase}/` : `${cleanBase}${p}`;
  };

  const extras = getSeoMetaExtras(route.path);
  const samples = route.curatedSamples?.length ? route.curatedSamples : extras.curatedSamples;
  const relatedPaths = route.relatedPaths?.length ? route.relatedPaths : extras.relatedPaths;
  const relatedRoutes = relatedPaths
    .map((p) => allRoutes.find((item) => item.path === p))
    .filter((item): item is SeoRouteMeta => Boolean(item));

  return (
    <div className="seo-footer-shell">
      <style dangerouslySetInnerHTML={{ __html: SEO_INLINE_CSS }} />

      <section className="seo-block" aria-label="そのまま使える厳選文例 3選">
        <h2 className="seo-section__heading">そのまま使える厳選文例 3選（1タップで適用）</h2>
        <p className="seo-sub">気になる文例を選ぶと、上の便箋エディタへそのまま反映されてすぐ編集・送信できます。</p>
        <div className="sample-grid">
          {samples.map((sample, idx) => (
            <article key={`${route.path}-sample-${idx}`} className="sample-card">
              <span className="sample-card__tag">{sample.label}</span>
              <h3 className="sample-card__title">{sample.title}</h3>
              <p className="sample-card__body">{sample.body}</p>
              <button
                type="button"
                className="curated-sample-btn"
                data-sample-index={idx}
                data-sample-payload={JSON.stringify(sample)}
              >
                1タップでこの文例を使う
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="seo-block" aria-label="関連シーンから選ぶ">
        <h2 className="seo-section__heading">関連シーンから選ぶ</h2>
        <div className="related-grid">
          {relatedRoutes.map((item) => (
            <a key={item.path} href={toHref(item.path)} className="related-card">
              <span className="related-card__title">{item.h1}</span>
              <span className="related-card__lead">{item.lead}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="seo-block" aria-label="こころレターの安心ポイント比較表">
        <h2 className="seo-section__heading">こころレターの安心ポイント比較表</h2>
        <div className="compare-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th>比較ポイント</th>
                <th className="col-kokoro">こころレター</th>
                <th>一般的なチャット・SNS</th>
                <th>紙の手紙</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((row) => (
                <tr key={row.feature}>
                  <th>{row.feature}</th>
                  <td className="col-kokoro">{row.kokoro}</td>
                  <td>{row.chat}</td>
                  <td>{row.paper}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="seo-section" aria-label="シーン別手紙とよくある質問">
        <div className="seo-section__grid">
          <nav className="lp-links" aria-label="相手・目的別の専用ページ">
            <h2 className="seo-section__heading">相手・シーン別のLINE手紙ページ（全{allRoutes.length}種）</h2>
            <ul className="lp-links__list">
              {allRoutes.map((item) => (
                <li key={item.path}>
                  <a
                    href={toHref(item.path)}
                    aria-current={item.path === route.path ? 'page' : undefined}
                    className={item.path === route.path ? 'lp-link lp-link--current' : 'lp-link'}
                  >
                    {item.h1}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="faq-box">
            <h2 className="seo-section__heading">よくある質問</h2>
            <div className="faq-list">
              {faqs.map((faq) => (
                <details key={faq.question} className="faq-item">
                  <summary className="faq-item__q">{faq.question}</summary>
                  <p className="faq-item__a">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <p>kokoro-letter (こころレター / LINE手紙) — 登録不要・サーバー保存なし・完全無料</p>
      </footer>
    </div>
  );
}
