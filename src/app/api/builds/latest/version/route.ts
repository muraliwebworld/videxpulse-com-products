import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';

export async function GET() {
  const db = getDB();
  const build = db
    .prepare(
      `SELECT version, filename, size_bytes, sha256, created_at FROM builds WHERE product_slug = 'control-panel' ORDER BY is_latest DESC, id DESC LIMIT 1`
    )
    .get() as
    | { version: string; filename: string; size_bytes: number; sha256: string; created_at: string }
    | undefined;

  if (!build) {
    return NextResponse.json({ error: 'No build available' }, { status: 404 });
  }

  return NextResponse.json(
    {
      version: String(build.version),
      filename: String(build.filename),
      size_bytes: Number(build.size_bytes),
      sha256: String(build.sha256),
      created_at: String(build.created_at),
      download_url: 'https://www.videxpulse.com/api/builds/latest/download',
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
