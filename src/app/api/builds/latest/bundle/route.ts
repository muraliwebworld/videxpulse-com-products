import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { BUILDS_DIR, getDB } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { createZipBuffer } from '@/lib/zip';

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  const db = getDB();
  const build = db
    .prepare(
      `SELECT id, version, filename, stored_path FROM builds WHERE product_slug = 'control-panel' ORDER BY is_latest DESC, id DESC LIMIT 1`
    )
    .get() as
    | { id: number; version: string; filename: string; stored_path: string }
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

  const entries = [
    {
      name: build.filename || 'vxpanel',
      data: fs.readFileSync(build.stored_path),
      mode: 0o100755,
    },
  ];

  const installShPath = path.join(BUILDS_DIR, 'install.sh');
  if (fs.existsSync(installShPath)) {
    entries.push({
      name: 'install.sh',
      data: fs.readFileSync(installShPath),
      mode: 0o100755,
    });
  }

  const zipBuf = createZipBuffer(entries);
  const safeVersion = String(build.version || 'latest').replace(/[^a-zA-Z0-9._-]/g, '_');
  const zipFilename = `videxpulse-control-panel-${safeVersion}.zip`;

  return new NextResponse(new Uint8Array(zipBuf), {
    status: 200,
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${zipFilename}"`,
      'Content-Length': String(zipBuf.length),
      'Cache-Control': 'no-store',
    },
  });
}
