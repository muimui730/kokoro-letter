import type { SeoRouteMeta } from '../../core/seoRoutes';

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

export function SeoFaqSection({ route, allRoutes, faqs, basePath = '' }: SeoFaqSectionProps) {
  const cleanBase = basePath.replace(/\/$/, '');
  const toHref = (p: string): string => {
    if (!cleanBase) return p;
    return p === '/' ? `${cleanBase}/` : `${cleanBase}${p}`;
  };

  return (
    <div className="seo-footer-shell">
      <section className="seo-section" aria-label="シーン別手紙とよくある質問">
        <div className="seo-section__grid">
          <nav className="lp-links" aria-label="相手・目的別の専用ページ">
            <h2 className="seo-section__heading">相手・シーン別のLINE手紙ページ</h2>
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
