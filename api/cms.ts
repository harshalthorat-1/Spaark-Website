import crypto from 'node:crypto';

const KV_KEY = 'spaark:cms:live';

function getCapabilities() {
  const kv = Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
  const github = Boolean(process.env.GITHUB_TOKEN);
  const blob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  const authRequired = Boolean(process.env.CMS_ADMIN_PASSWORD);
  return {
    kv,
    github,
    blob,
    authRequired,
    siteUrl: process.env.VITE_SITE_URL || 'https://spaarkin.vercel.app',
  };
}

function isAuthorized(req: Request): boolean {
  const expected = process.env.CMS_ADMIN_PASSWORD;
  if (!expected) {
    // Allow access only when remote cloud write secrets are not yet attached,
    // or require CMS_ADMIN_PASSWORD once configured in Vercel Environment Variables.
    return !process.env.KV_REST_API_TOKEN && !process.env.GITHUB_TOKEN;
  }
  const authHeader = req.headers.get('authorization') || '';
  const provided = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function readFromKv(): Promise<unknown | null> {
  const baseUrl = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!baseUrl || !token) return null;

  const res = await fetch(`${baseUrl.replace(/\/+$/, '')}/get/${encodeURIComponent(KV_KEY)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { result?: string | null };
  if (!json.result) return null;
  try {
    return typeof json.result === 'string' ? JSON.parse(json.result) : json.result;
  } catch {
    return null;
  }
}

async function writeToKv(data: unknown): Promise<void> {
  const baseUrl = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!baseUrl || !token) return;

  const payload = JSON.stringify(data);
  const res = await fetch(`${baseUrl.replace(/\/+$/, '')}/set/${encodeURIComponent(KV_KEY)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Vercel KV write failed (${res.status}): ${errText}`);
  }
}

async function commitCmsToGitHub(data: unknown): Promise<string> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return '';

  const ownerRepo = process.env.GITHUB_REPO || 'harshalthorat-1/Spaark-Website';
  const branch = process.env.GITHUB_BRANCH || 'main';
  const filePath = 'src/cms/spaark.cms.json';
  const apiUrl = `https://api.github.com/repos/${ownerRepo}/contents/${filePath}`;

  const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'spaark-vercel-cms',
    },
  });

  let sha: string | undefined;
  if (getRes.ok) {
    const existing = (await getRes.json()) as { sha?: string };
    sha = existing.sha;
  }

  const contentB64 = Buffer.from(`${JSON.stringify(data, null, 2)}\n`, 'utf-8').toString('base64');
  const putRes = await fetch(apiUrl, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'spaark-vercel-cms',
    },
    body: JSON.stringify({
      message: 'chore(cms): publish content updates from SPAARK Admin Studio',
      content: contentB64,
      branch,
      ...(sha ? { sha } : {}),
    }),
  });

  if (!putRes.ok) {
    const errText = await putRes.text();
    throw new Error(`GitHub commit failed (${putRes.status}): ${errText}`);
  }
  const result = (await putRes.json()) as { commit?: { sha?: string } };
  return result.commit?.sha ?? 'committed';
}

export async function GET() {
  const capabilities = getCapabilities();
  const data = await readFromKv();
  return Response.json(
    {
      source: data ? 'kv' : 'static',
      data,
      capabilities,
    },
    {
      headers: {
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    }
  );
}

export async function POST(req: Request) {
  const capabilities = getCapabilities();

  if (!isAuthorized(req)) {
    return Response.json(
      {
        ok: false,
        authRequired: true,
        message: 'Unauthorized. Enter your valid CMS_ADMIN_PASSWORD passcode.',
      },
      { status: 401, headers: { 'X-Robots-Tag': 'noindex, nofollow' } }
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    action?: string;
    data?: unknown;
  };

  if (body.action === 'verify') {
    return Response.json(
      {
        ok: true,
        authRequired: capabilities.authRequired,
        capabilities,
      },
      { headers: { 'X-Robots-Tag': 'noindex, nofollow' } }
    );
  }

  if (body.action === 'publish' && body.data) {
    const publishedTargets: string[] = [];

    if (capabilities.kv) {
      await writeToKv(body.data);
      publishedTargets.push('vercel-kv');
    }

    if (capabilities.github) {
      await commitCmsToGitHub(body.data);
      publishedTargets.push('github-repo');
    }

    if (publishedTargets.length === 0) {
      return Response.json(
        {
          ok: false,
          publishedTargets: ['local-draft'],
          message:
            'Browser draft updated! Connect KV_REST_API_URL + KV_REST_API_TOKEN (Vercel KV) or GITHUB_TOKEN + CMS_ADMIN_PASSWORD in Vercel Environment Variables to push edits live globally.',
        },
        { status: 200, headers: { 'X-Robots-Tag': 'noindex, nofollow' } }
      );
    }

    return Response.json(
      {
        ok: true,
        publishedTargets,
        message: `Published live via ${publishedTargets.join(' + ')}.`,
      },
      { headers: { 'X-Robots-Tag': 'noindex, nofollow' } }
    );
  }

  return Response.json(
    { ok: false, message: 'Invalid CMS action.' },
    { status: 400, headers: { 'X-Robots-Tag': 'noindex, nofollow' } }
  );
}
