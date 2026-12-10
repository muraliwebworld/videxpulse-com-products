import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const db = getDB();
  const row = db
    .prepare(`SELECT id, name, email, role, totp_enabled, created_at FROM users WHERE id = ?`)
    .get(user.id) as
    | { id: number; name: string; email: string; role: string; totp_enabled: number; created_at: string }
    | undefined;

  if (!row) {
    return NextResponse.json({ error: 'User not found.' }, { status: 404 });
  }

  const passkeys = db
    .prepare(`SELECT id, device_name, created_at FROM passkey_credentials WHERE user_id = ? ORDER BY id DESC`)
    .all(user.id) as Array<{ id: number; device_name: string; created_at: string }>;

  return NextResponse.json({
    user: {
      id: Number(row.id),
      name: String(row.name),
      email: String(row.email),
      role: String(row.role),
      created_at: String(row.created_at),
    },
    totp_enabled: Boolean(Number(row.totp_enabled || 0)),
    passkeys: passkeys.map((p) => ({
      id: Number(p.id),
      device_name: String(p.device_name || 'Passkey'),
      created_at: String(p.created_at || ''),
    })),
  });
}
