import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';

const MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};

const ASSETS_ROOT = path.resolve(process.cwd(), 'assets');

/** Serves static raster images stored inside frontend/assets at /assets/* paths with ETag & SWR caching. */
export async function GET(
  req: Request,
  context: { params: Promise<{ slug?: string[] }> }
) {
  const resolvedParams = await context.params;
  const segments = resolvedParams?.slug || [];
  if (segments.length === 0) {
    return NextResponse.json({ error: 'Asset path required' }, { status: 400 });
  }

  if (segments.some((seg) => !seg || seg === '.' || seg === '..' || seg.includes('\0'))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const targetPath = path.resolve(ASSETS_ROOT, ...segments);
  if (!targetPath.startsWith(ASSETS_ROOT + path.sep)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const ext = path.extname(targetPath).toLowerCase();
  const contentType = MIME_TYPES[ext];
  if (!contentType) {
    return NextResponse.json({ error: 'Unsupported asset type' }, { status: 403 });
  }

  try {
    const [realRoot, realTarget] = await Promise.all([
      fs.realpath(ASSETS_ROOT),
      fs.realpath(targetPath),
    ]);
    if (!realTarget.startsWith(realRoot + path.sep)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const stat = await fs.stat(realTarget);
    const etagRaw = crypto
      .createHash('sha1')
      .update(`${stat.size}:${stat.mtimeMs}`)
      .digest('hex')
      .slice(0, 16);
    const etag = `"${etagRaw}"`;

    const cacheControl =
      process.env.NODE_ENV === 'production'
        ? 'public, max-age=604800, stale-while-revalidate=86400'
        : 'no-cache, no-store, must-revalidate';

    if (req.headers.get('if-none-match') === etag && process.env.NODE_ENV === 'production') {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: etag,
          'Cache-Control': cacheControl,
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    const fileBuffer = await fs.readFile(realTarget);

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        ETag: etag,
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'",
        'Cache-Control': cacheControl,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Asset not found' }, { status: 404 });
  }
}
