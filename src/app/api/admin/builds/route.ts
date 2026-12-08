import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { BUILDS_DIR, getDB } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const db = getDB();
  const builds = db
    .prepare(`SELECT id, product_slug, version, filename, size_bytes, sha256, notes, is_latest, uploaded_by, created_at FROM builds ORDER BY id DESC`)
    .all();
  const downloads = db
    .prepare(`SELECT d.id, d.user_email, d.ip, d.created_at, b.version, b.filename FROM download_logs d JOIN builds b ON d.build_id = b.id ORDER BY d.id DESC LIMIT 100`)
    .all();
  const usersCount = db.prepare(`SELECT COUNT(*) as total FROM users`).get() as { total: number };

  return NextResponse.json({ builds, downloads, users_count: usersCount.total });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const version = String(formData.get('version') || '').trim();
    const notes = String(formData.get('notes') || '').trim();

    if (!file || !version) {
      return NextResponse.json({ error: 'Build file and version are required.' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

    const safeFile = path.basename(file.name).replace(/[^a-zA-Z0-9._-]/g, '_');
    const safeVer = version.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storedName = `${safeVer}-${Date.now()}-${safeFile}`;
    const storedPath = path.join(BUILDS_DIR, storedName);

    fs.mkdirSync(BUILDS_DIR, { recursive: true });
    fs.writeFileSync(storedPath, buffer, { mode: 0o600 });

    const db = getDB();
    db.prepare(`UPDATE builds SET is_latest = 0 WHERE product_slug = 'control-panel'`).run();
    const info = db
      .prepare(
        `INSERT INTO builds (product_slug, version, filename, stored_path, size_bytes, sha256, notes, is_latest, uploaded_by)
         VALUES ('control-panel', ?, ?, ?, ?, ?, ?, 1, ?)`
      )
      .run(version, safeFile, storedPath, buffer.length, sha256, notes, user.email);

    return NextResponse.json({
      status: 'uploaded',
      build: {
        id: Number(info.lastInsertRowid),
        version,
        filename: safeFile,
        size_bytes: buffer.length,
        sha256,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!id) {
    return NextResponse.json({ error: 'Build id required' }, { status: 400 });
  }
  const db = getDB();
  const row = db.prepare(`SELECT stored_path FROM builds WHERE id = ?`).get(id) as { stored_path: string } | undefined;
  if (row?.stored_path && fs.existsSync(row.stored_path)) {
    fs.unlinkSync(row.stored_path);
  }
  db.prepare(`DELETE FROM builds WHERE id = ?`).run(id);
  return NextResponse.json({ status: 'deleted' });
}
