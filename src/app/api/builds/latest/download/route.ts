import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs';
import { getDB } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  const db = getDB();
  const build = db
    .prepare(
      `SELECT id, version, filename, stored_path, size_bytes, sha256
       FROM builds
       WHERE product_slug = 'control-panel'
       ORDER BY is_latest DESC, id DESC LIMIT 1`
    )
    .get() as
    | {
        id: number;
        version: string;
        filename: string;
        stored_path: string;
        size_bytes: number;
        sha256: string;
      }
    | undefined;

  if (!build || !fs.existsSync(build.stored_path)) {
    return NextResponse.json(
      { error: 'No build file uploaded yet by administrator.' },
      { status: 404 }
    );
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  db.prepare(`INSERT INTO download_logs (build_id, user_id, user_email, ip) VALUES (?, ?, ?, ?)`).run(
    build.id,
    user?.id ?? 0,
    user?.email ?? 'public',
    ip
  );

  const fileBuffer = fs.readFileSync(build.stored_path);
  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${build.filename}"`,
      'Content-Length': String(fileBuffer.length),
      'X-Checksum-Sha256': String(build.sha256),
      'Cache-Control': 'no-store',
    },
  });
}
