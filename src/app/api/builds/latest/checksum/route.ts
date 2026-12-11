import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';

export async function GET() {
  const db = getDB();
  const build = db
    .prepare(
      `SELECT filename, sha256 FROM builds WHERE product_slug = 'control-panel' ORDER BY is_latest DESC, id DESC LIMIT 1`
    )
    .get() as { filename: string; sha256: string } | undefined;

  if (!build) {
    return new NextResponse('No build available\n', { status: 404 });
  }

  return new NextResponse(`${build.sha256}  vxpanel\n`, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
