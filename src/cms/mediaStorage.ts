import { useEffect, useState } from 'react';

const DB_NAME = 'spaark_cms_media_v1';
const STORE_NAME = 'assets';
const IDB_PREFIX = 'idb://';

const objectUrlCache = new Map<string, string>();

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function saveLocalMediaBlob(file: Blob, prefix = 'media'): Promise<string> {
  const id = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const db = await openMediaDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(file, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed saving media'));
  });
  db.close();
  const key = `${IDB_PREFIX}${id}`;
  objectUrlCache.set(key, URL.createObjectURL(file));
  return key;
}

export async function resolveIdbUrl(src: string): Promise<string> {
  if (!src.startsWith(IDB_PREFIX)) return src;
  const [baseKey, hashPart] = src.split('#');
  const cached = objectUrlCache.get(baseKey);
  if (cached) return hashPart ? `${cached}#${hashPart}` : cached;

  const id = baseKey.slice(IDB_PREFIX.length);
  const db = await openMediaDb();
  const blob = await new Promise<Blob | undefined>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => resolve(req.result as Blob | undefined);
    req.onerror = () => reject(req.error);
  });
  db.close();

  if (!blob) return '';
  const url = URL.createObjectURL(blob);
  objectUrlCache.set(baseKey, url);
  return hashPart ? `${url}#${hashPart}` : url;
}

export function useResolvedMediaUrl(src?: string): string {
  const [loaded, setLoaded] = useState<{ src: string; url: string } | null>(null);

  const directSync = (() => {
    if (!src) return '';
    if (!src.startsWith(IDB_PREFIX)) return src;
    const [baseKey, hashPart] = src.split('#');
    const hit = objectUrlCache.get(baseKey);
    return hit ? (hashPart ? `${hit}#${hashPart}` : hit) : '';
  })();

  useEffect(() => {
    if (!src || !src.startsWith(IDB_PREFIX) || directSync) return;
    let cancelled = false;
    resolveIdbUrl(src)
      .then((url) => {
        if (!cancelled) setLoaded({ src, url });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ src, url: '' });
      });
    return () => {
      cancelled = true;
    };
  }, [src, directSync]);

  if (directSync) return directSync;
  return loaded && loaded.src === src ? loaded.url : '';
}

export interface UploadResult {
  url: string;
  storage: 'vercel-blob' | 'github' | 'local-indexeddb';
  message: string;
}

export async function uploadMediaAsset(
  file: File,
  folder: 'videos' | 'images',
  adminToken?: string
): Promise<UploadResult> {
  // 1. Attempt Vercel Serverless Upload (/api/upload) if available
  try {
    const headers: Record<string, string> = {
      'content-type': file.type || 'application/octet-stream',
      'x-filename': encodeURIComponent(file.name),
      'x-folder': folder,
    };
    if (adminToken?.trim()) {
      headers.authorization = `Bearer ${adminToken.trim()}`;
    }

    const res = await fetch('/api/upload', {
      method: 'POST',
      headers,
      body: file,
    });

    if (res.ok) {
      const json = (await res.json()) as {
        url?: string;
        storage?: 'vercel-blob' | 'github';
        message?: string;
      };
      if (json.url) {
        return {
          url: json.url,
          storage: json.storage ?? 'vercel-blob',
          message: json.message ?? `Uploaded ${file.name} cleanly.`,
        };
      }
    } else if (res.status === 401) {
      throw new Error('Admin passcode is invalid or missing. Sign in to upload to Vercel storage.');
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('Admin passcode')) {
      throw err;
    }
  }

  // 2. Fallback seamlessly to persistent browser IndexedDB storage for instant preview
  const localKey = await saveLocalMediaBlob(file, folder === 'videos' ? 'vid' : 'img');
  return {
    url: localKey,
    storage: 'local-indexeddb',
    message: `Saved "${file.name}" in browser storage for instant local preview. Connect BLOB_READ_WRITE_TOKEN (or GITHUB_TOKEN) on Vercel for global CDN uploads.`,
  };
}
