import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }

  const search = (new URL(req.url).searchParams.get('q') || '').trim().toLowerCase();
  const db = getDB();

  const params: string[] = [];
  let where = '1 = 1';
  if (search) {
    where = '(LOWER(u.name) LIKE ? OR LOWER(u.email) LIKE ?)';
    const like = `%${search}%`;
    params.push(like, like);
  }

  const rows = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.status, u.totp_enabled, u.created_at,
              (SELECT COUNT(*) FROM passkey_credentials p WHERE p.user_id = u.id) AS passkey_count
       FROM users u
       WHERE ${where}
       ORDER BY u.id DESC
       LIMIT 200`
    )
    .all(...params) as Array<Record<string, unknown>>;

  return NextResponse.json({
    users: rows.map((r) => ({
      id: Number(r.id),
      name: String(r.name || ''),
      email: String(r.email || ''),
      role: String(r.role || 'user'),
      status: String(r.status || 'active'),
      totp_enabled: Boolean(Number(r.totp_enabled || 0)),
      passkey_count: Number(r.passkey_count || 0),
      created_at: String(r.created_at || ''),
    })),
  });
}
