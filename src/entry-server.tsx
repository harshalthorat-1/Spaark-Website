import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.tsx';
import { BUSINESS_INFO, resolveRouteMeta } from './seo/siteConfig.ts';

function escapeHtmlAttr(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function renderRoute(pathname: string) {
  const route = resolveRouteMeta(pathname);
  const appHtml = renderToString(
    <StrictMode>
      <App initialPath={route.path} />
    </StrictMode>
  );

  const jsonLdScript =
    route.jsonLd.length > 0
      ? `<script id="spaark-jsonld" type="application/ld+json">${JSON.stringify(
          route.jsonLd.length === 1 ? route.jsonLd[0] : route.jsonLd
        )}</script>`
      : '';

  const headTags = [
    `<title>${escapeHtmlAttr(route.title)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(route.description)}" />`,
    `<meta name="robots" content="${route.robots}" />`,
    `<link rel="canonical" href="${escapeHtmlAttr(route.canonicalUrl)}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(route.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(route.description)}" />`,
    `<meta property="og:type" content="${route.ogType}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(route.canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(route.ogImage)}" />`,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(route.ogImageAlt)}" />`,
    `<meta property="og:site_name" content="${escapeHtmlAttr(BUSINESS_INFO.brandName)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(route.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(route.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(route.ogImage)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtmlAttr(route.ogImageAlt)}" />`,
    jsonLdScript,
  ]
    .filter(Boolean)
    .join('\n    ');

  return { appHtml, headTags, route };
}
