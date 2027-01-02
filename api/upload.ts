import crypto from 'node:crypto';

function isAuthorized(req: Request): boolean {
  const expected = process.env.CMS_ADMIN_PASSWORD;
  if (!expected) {
    return !process.env.BLOB_READ_WRITE_TOKEN && !process.env.GITHUB_TOKEN;
  }
  const authHeader = req.headers.get('authorization') || '';
  const provided = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function sanitizeFileName(raw: string): string {
  const decoded = decodeURIComponent(raw || 'upload.bin');
  return decoded
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '') || `upload-${Date.now()}`;
}

export async function POST(req: Request) {
  if (!isAuthorized(req)) {
    return Response.json(
      { ok: false, message: 'Unauthorized. Valid admin passcode required.' },
      { status: 401, headers: { 'X-Robots-Tag': 'noindex, nofollow' } }
    );
  }

  const rawName = req.headers.get('x-filename') || `asset-${Date.now()}.bin`;
  const folder = req.headers.get('x-folder') === 'videos' ? 'videos' : 'images';
  const safeName = `${Date.now()}-${sanitizeFileName(rawName)}`;
  const contentType = req.headers.get('content-type') || 'application/octet-stream';
  const arrayBuffer = await req.arrayBuffer();

  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (blobToken) {
    const pathname = `spaark/${folder}/${safeName}`;
    const blobRes = await fetch(`https://blob.vercel-storage.com/${pathname}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${blobToken}`,
        'content-type': contentType,
        'x-api-version': '7',
        'x-add-random-suffix': '0',
      },
      body: arrayBuffer,
    });

    if (!blobRes.ok) {
      const errText = await blobRes.text();
      return Response.json(
        { ok: false, message: `Vercel Blob upload failed (${blobRes.status}): ${errText}` },
        { status: 500, headers: { 'X-Robots-Tag': 'noindex, nofollow' } }
      );
    }

    const json = (await blobRes.json()) as { url?: string };
    return Response.json(
      {
        ok: true,
        url: json.url,
        storage: 'vercel-blob',
        message: `Uploaded to Vercel Blob (${safeName}).`,
      },
      { headers: { 'X-Robots-Tag': 'noindex, nofollow' } }
    );
  }

  const githubToken = process.env.GITHUB_TOKEN;
  if (githubToken && arrayBuffer.byteLength <= 4 * 1024 * 1024) {
    const ownerRepo = process.env.GITHUB_REPO || 'harshalthorat-1/Spaark-Website';
    const branch = process.env.GITHUB_BRANCH || 'main';
    const publicPath = `uploads/${folder}/${safeName}`;
    const repoPath = `public/${publicPath}`;

    const putRes = await fetch(`https://api.github.com/repos/${ownerRepo}/contents/${repoPath}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${githubToken}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'User-Agent': 'spaark-vercel-cms',
      },
      body: JSON.stringify({
        message: `chore(cms-media): upload ${safeName}`,
        content: Buffer.from(arrayBuffer).toString('base64'),
        branch,
      }),
    });

    if (putRes.ok) {
      return Response.json(
        {
          ok: true,
          url: `/${publicPath}`,
          storage: 'github',
          message: `Uploaded to GitHub repository (/public/${publicPath}).`,
        },
        { headers: { 'X-Robots-Tag': 'noindex, nofollow' } }
      );
    }
  }

  return Response.json(
    {
      ok: false,
      cloudConfigured: false,
      message: 'Cloud upload storage not configured; using browser IndexedDB fallback.',
    },
    { status: 501, headers: { 'X-Robots-Tag': 'noindex, nofollow' } }
  );
}
