import fs from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';

const MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};

const ASSETS_ROOT = path.resolve(process.cwd(), 'assets');

/** Serves static images stored inside frontend/assets at /assets/* paths. */
export async function GET(
  _req: Request,
  context: { params: { slug?: string[] } }
) {
  const segments = context.params?.slug || [];
  if (segments.length === 0) {
    return NextResponse.json({ error: 'Asset path required' }, { status: 400 });
  }

  const targetPath = path.resolve(ASSETS_ROOT, ...segments);
  if (!targetPath.startsWith(ASSETS_ROOT + path.sep)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const fileBuffer = await fs.readFile(targetPath);
    const ext = path.extname(targetPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control':
          process.env.NODE_ENV === 'production'
            ? 'public, max-age=3600, must-revalidate'
            : 'no-cache, no-store, must-revalidate',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Asset not found' }, { status: 404 });
  }
}
