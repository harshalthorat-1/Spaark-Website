import { useSyncExternalStore } from 'react';
import rawCmsData from './spaark.cms.json';
import type { SpaarkCmsData } from './cmsTypes';

export const CMS_DRAFT_STORAGE_KEY = 'spaark_cms_draft_v1';
export const ADMIN_TOKEN_STORAGE_KEY = 'spaark_admin_token_v1';
const CMS_CHANGE_EVENT = 'spaark:cms-updated';

export const DEFAULT_CMS_DATA = rawCmsData as SpaarkCmsData;

let cachedRaw: string | null = null;
let cachedParsed: SpaarkCmsData = DEFAULT_CMS_DATA;
let remoteLiveCms: SpaarkCmsData | null = null;
let remoteHydrated = false;

export function mergeCmsWithDefaults(parsed: Partial<SpaarkCmsData>): SpaarkCmsData {
  return {
    ...DEFAULT_CMS_DATA,
    ...parsed,
    site: { ...DEFAULT_CMS_DATA.site, ...(parsed.site ?? {}) },
    homeContent:
      DEFAULT_CMS_DATA.homeContent || parsed.homeContent
        ? { ...(DEFAULT_CMS_DATA.homeContent as NonNullable<SpaarkCmsData['homeContent']>), ...(parsed.homeContent ?? {}) }
        : undefined,
    navigation: parsed.navigation ?? DEFAULT_CMS_DATA.navigation,
    buildServices: parsed.buildServices ?? DEFAULT_CMS_DATA.buildServices,
    processSteps: parsed.processSteps ?? DEFAULT_CMS_DATA.processSteps,
    pages: {
      home: { ...DEFAULT_CMS_DATA.pages.home, ...(parsed.pages?.home ?? {}) },
      blogIndex: { ...DEFAULT_CMS_DATA.pages.blogIndex, ...(parsed.pages?.blogIndex ?? {}) },
      faq: { ...DEFAULT_CMS_DATA.pages.faq, ...(parsed.pages?.faq ?? {}) },
    },
    robots: { ...DEFAULT_CMS_DATA.robots, ...(parsed.robots ?? {}) },
    mediaAlts: { ...DEFAULT_CMS_DATA.mediaAlts, ...(parsed.mediaAlts ?? {}) },
  };
}

function readBrowserCmsSnapshot(): SpaarkCmsData {
  if (typeof window === 'undefined') {
    return DEFAULT_CMS_DATA;
  }
  try {
    const raw = window.localStorage.getItem(CMS_DRAFT_STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedParsed = remoteLiveCms ?? DEFAULT_CMS_DATA;
      return cachedParsed;
    }
    if (raw === cachedRaw) {
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as Partial<SpaarkCmsData>;
    const merged = mergeCmsWithDefaults(parsed);
    cachedRaw = raw;
    cachedParsed = merged;
    return merged;
  } catch {
    return remoteLiveCms ?? DEFAULT_CMS_DATA;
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
 * then syncs any live Vercel KV/Redis payload or local Admin Studio draft seamlessly.
 */
export function useCmsData(): SpaarkCmsData {
  return useSyncExternalStore(
    subscribeCms,
    readBrowserCmsSnapshot,
    () => DEFAULT_CMS_DATA
  );
}

export interface CmsServerCapabilities {
  authRequired: boolean;
  kv: boolean;
  github: boolean;
  blob: boolean;
  siteUrl?: string;
}

export async function hydrateRemoteCms(): Promise<CmsServerCapabilities | null> {
  if (typeof window === 'undefined') return null;
  try {
    const res = await fetch('/api/cms', { cache: 'no-store' });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      source?: string;
      data?: Partial<SpaarkCmsData> | null;
      capabilities?: CmsServerCapabilities;
    };
    if (json.data) {
      remoteLiveCms = mergeCmsWithDefaults(json.data);
      cachedRaw = null;
      cachedParsed = remoteLiveCms;
      window.dispatchEvent(new Event(CMS_CHANGE_EVENT));
    }
    remoteHydrated = true;
    return json.capabilities ?? null;
  } catch {
    remoteHydrated = true;
    return null;
  }
}

export function hasHydratedRemoteCms(): boolean {
  return remoteHydrated;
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
  cachedParsed = remoteLiveCms ?? DEFAULT_CMS_DATA;
  window.dispatchEvent(new Event(CMS_CHANGE_EVENT));
}

export async function verifyAdminPasscode(passcode: string): Promise<{
  ok: boolean;
  authRequired: boolean;
  message?: string;
}> {
  try {
    const res = await fetch('/api/cms', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(passcode.trim() ? { authorization: `Bearer ${passcode.trim()}` } : {}),
      },
      body: JSON.stringify({ action: 'verify' }),
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { ok: true, authRequired: false };
    }
    const json = (await res.json()) as {
      ok?: boolean;
      authRequired?: boolean;
      message?: string;
    };
    return {
      ok: Boolean(json.ok),
      authRequired: Boolean(json.authRequired),
      message: json.message,
    };
  } catch {
    return { ok: true, authRequired: false };
  }
}

export async function publishCmsRemote(
  data: SpaarkCmsData,
  adminToken?: string
): Promise<{
  ok: boolean;
  publishedTargets: string[];
  message: string;
}> {
  saveCmsDraft(data);
  try {
    const res = await fetch('/api/cms', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(adminToken?.trim() ? { authorization: `Bearer ${adminToken.trim()}` } : {}),
      },
      body: JSON.stringify({ action: 'publish', data }),
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        publishedTargets: ['local-draft'],
        message: 'Saved locally. Live API endpoint (/api/cms) becomes active when deployed on Vercel.',
      };
    }
    const json = (await res.json()) as {
      ok?: boolean;
      publishedTargets?: string[];
      message?: string;
    };
    if (!res.ok || !json.ok) {
      return {
        ok: false,
        publishedTargets: json.publishedTargets ?? ['local-draft'],
        message: json.message ?? 'Saved locally; remote publish unavailable.',
      };
    }
    remoteLiveCms = data;
    return {
      ok: true,
      publishedTargets: json.publishedTargets ?? ['vercel'],
      message: json.message ?? 'Published live to Vercel!',
    };
  } catch {
    return {
      ok: false,
      publishedTargets: ['local-draft'],
      message: 'Saved in browser storage. Deploy on Vercel or export spaark.cms.json to publish globally.',
    };
  }
}

export function buildRobotsTxt(data: SpaarkCmsData, siteUrl: string): string {
  const lines = [`# ${data.robots.extraNotes}`, 'User-agent: *'];
  for (const allowPath of data.robots.allow) {
    if (allowPath.trim()) lines.push(`Allow: ${allowPath.trim()}`);
  }
  const disallowList = data.robots.disallow.includes('/admin')
    ? data.robots.disallow
    : [...data.robots.disallow, '/admin'];
  for (const disallowPath of disallowList) {
    if (disallowPath.trim()) lines.push(`Disallow: ${disallowPath.trim()}`);
  }
  if (data.robots.includeSitemap) {
    lines.push('', `Sitemap: ${siteUrl.replace(/\/+$/, '')}/sitemap.xml`);
  }
  return `${lines.join('\n')}\n`;
}
