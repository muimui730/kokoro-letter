import './styles/dark.css';
import './styles/print.css';
import './styles/a11y.css';
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import { FALLBACK_ROUTE, FALLBACK_TEMPLATE, type RouteBootstrapPayload } from './core/defaultRoute';
import './styles/app.css';
import './styles/card.css';
import './styles/decor.css';
import './styles/envelope.css';
import './styles/sheet.css';
import './styles/assist.css';

function readBootstrapPayload(): RouteBootstrapPayload {
  const el = document.getElementById('k-route');
  if (el?.textContent) {
    try {
      const parsed = JSON.parse(el.textContent) as Partial<RouteBootstrapPayload>;
      if (parsed.route && parsed.template) {
        return { route: parsed.route, template: parsed.template };
      }
    } catch {
      // Fallback below
    }
  }
  return { route: FALLBACK_ROUTE, template: FALLBACK_TEMPLATE };
}

const rootEl = document.getElementById('root');
if (rootEl) {
  const { route, template } = readBootstrapPayload();
  const tree = (
    <StrictMode>
      <App initialRoute={route} initialTemplate={template} />
    </StrictMode>
  );

  if (rootEl.hasChildNodes()) {
    hydrateRoot(rootEl, tree);
  } else {
    createRoot(rootEl).render(tree);
  }
}
