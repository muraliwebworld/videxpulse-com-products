import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs';
import { getDB } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required to download VidexPulse Control Panel.' }, { status: 401 });
  }

  const db = getDB();
  const build = db
    .prepare(`SELECT id, version, filename, stored_path, size_bytes FROM builds WHERE product_slug = 'control-panel' ORDER BY is_latest DESC, id DESC LIMIT 1`)
    .get() as
    | { id: number; version: string; filename: string; stored_path: string; size_bytes: number }
    | undefined;

  if (!build || !fs.existsSync(build.stored_path)) {
    return NextResponse.json({ error: 'No build file uploaded yet by administrator.' }, { status: 404 });
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  db.prepare(`INSERT INTO download_logs (build_id, user_id, user_email, ip) VALUES (?, ?, ?, ?)`).run(
    build.id,
    user.id,
    user.email,
    ip
  );

  const fileBuffer = fs.readFileSync(build.stored_path);
  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${build.filename}"`,
      'Content-Length': String(fileBuffer.length),
      'Cache-Control': 'no-store',
    },
  });
}
