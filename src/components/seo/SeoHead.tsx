import React, { useEffect } from 'react';
import { BUSINESS_INFO, type ResolvedRoute } from '../../seo/siteConfig';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export const SeoHead: React.FC<{ route: ResolvedRoute }> = ({ route }) => {
  useEffect(() => {
    document.title = route.title;
    upsertMeta('name', 'description', route.description);
    upsertMeta('name', 'robots', route.robots);
    upsertLink('canonical', route.canonicalUrl);

    // Open Graph
    upsertMeta('property', 'og:title', route.title);
    upsertMeta('property', 'og:description', route.description);
    upsertMeta('property', 'og:type', route.ogType);
    upsertMeta('property', 'og:url', route.canonicalUrl);
    upsertMeta('property', 'og:image', route.ogImage);
    upsertMeta('property', 'og:image:alt', route.ogImageAlt);
    upsertMeta('property', 'og:site_name', BUSINESS_INFO.brandName);
    upsertMeta('property', 'og:locale', 'en_IN');

    // Twitter / X Card
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', route.title);
    upsertMeta('name', 'twitter:description', route.description);
    upsertMeta('name', 'twitter:image', route.ogImage);
    upsertMeta('name', 'twitter:image:alt', route.ogImageAlt);

    // JSON-LD Structured Data
    const existing = document.getElementById('spaark-jsonld');
    if (existing) existing.remove();
    if (route.jsonLd.length > 0) {
      const script = document.createElement('script');
      script.id = 'spaark-jsonld';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(
        route.jsonLd.length === 1 ? route.jsonLd[0] : route.jsonLd
      );
      document.head.appendChild(script);
    }
  }, [route]);

  return null;
};
