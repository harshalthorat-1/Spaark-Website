import { useSyncExternalStore } from 'react';
import rawCmsData from './spaark.cms.json';
import type { SpaarkCmsData } from './cmsTypes';

export const CMS_DRAFT_STORAGE_KEY = 'spaark_cms_draft_v1';
const CMS_CHANGE_EVENT = 'spaark:cms-updated';

export const DEFAULT_CMS_DATA = rawCmsData as SpaarkCmsData;

let cachedRaw: string | null = null;
let cachedParsed: SpaarkCmsData = DEFAULT_CMS_DATA;

function readBrowserCmsSnapshot(): SpaarkCmsData {
  if (typeof window === 'undefined') {
    return DEFAULT_CMS_DATA;
  }
  try {
    const raw = window.localStorage.getItem(CMS_DRAFT_STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedParsed = DEFAULT_CMS_DATA;
      return DEFAULT_CMS_DATA;
    }
    if (raw === cachedRaw) {
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as Partial<SpaarkCmsData>;
    const merged: SpaarkCmsData = {
      ...DEFAULT_CMS_DATA,
      ...parsed,
      site: { ...DEFAULT_CMS_DATA.site, ...(parsed.site ?? {}) },
      pages: {
        home: { ...DEFAULT_CMS_DATA.pages.home, ...(parsed.pages?.home ?? {}) },
        blogIndex: { ...DEFAULT_CMS_DATA.pages.blogIndex, ...(parsed.pages?.blogIndex ?? {}) },
        faq: { ...DEFAULT_CMS_DATA.pages.faq, ...(parsed.pages?.faq ?? {}) },
      },
      robots: { ...DEFAULT_CMS_DATA.robots, ...(parsed.robots ?? {}) },
      mediaAlts: { ...DEFAULT_CMS_DATA.mediaAlts, ...(parsed.mediaAlts ?? {}) },
    };
    cachedRaw = raw;
    cachedParsed = merged;
    return merged;
  } catch {
    return DEFAULT_CMS_DATA;
  }
}

function subscribeCms(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onUpdate = () => listener();
  window.addEventListener('storage', onUpdate);
  window.addEventListener(CMS_CHANGE_EVENT, onUpdate);
  return () => {
    window.removeEventListener('storage', onUpdate);
    window.removeEventListener(CMS_CHANGE_EVENT, onUpdate);
  };
}

/**
 * Hydration-safe reactive CMS hook: renders committed JSON during SSR & initial hydration,
 * then syncs any local Studio CMS draft seamlessly.
 */
export function useCmsData(): SpaarkCmsData {
  return useSyncExternalStore(
    subscribeCms,
    readBrowserCmsSnapshot,
    () => DEFAULT_CMS_DATA
  );
}

export function saveCmsDraft(next: SpaarkCmsData): void {
  if (typeof window === 'undefined') return;
  const serialized = JSON.stringify(next, null, 2);
  window.localStorage.setItem(CMS_DRAFT_STORAGE_KEY, serialized);
  cachedRaw = serialized;
  cachedParsed = next;
  window.dispatchEvent(new Event(CMS_CHANGE_EVENT));
}

export function clearCmsDraft(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(CMS_DRAFT_STORAGE_KEY);
  cachedRaw = null;
  cachedParsed = DEFAULT_CMS_DATA;
  window.dispatchEvent(new Event(CMS_CHANGE_EVENT));
}

export function buildRobotsTxt(data: SpaarkCmsData, siteUrl: string): string {
  const lines = [`# ${data.robots.extraNotes}`, 'User-agent: *'];
  for (const allowPath of data.robots.allow) {
    if (allowPath.trim()) lines.push(`Allow: ${allowPath.trim()}`);
  }
  for (const disallowPath of data.robots.disallow) {
    if (disallowPath.trim()) lines.push(`Disallow: ${disallowPath.trim()}`);
  }
  if (data.robots.includeSitemap) {
    lines.push('', `Sitemap: ${siteUrl.replace(/\/+$/, '')}/sitemap.xml`);
  }
  return `${lines.join('\n')}\n`;
}
