import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { setSessionCookie, signSession, verifyPending2FA } from '@/lib/auth';
import { verifyTotpCode } from '@/lib/totp';

export async function POST(req: NextRequest) {
  try {
    const { pending_token, code } = await req.json();
    const pendingUser = await verifyPending2FA(String(pending_token || ''));
    if (!pendingUser) {
      return NextResponse.json(
        { error: '2FA session expired. Please sign in again.' },
        { status: 401 }
      );
    }

    const db = getDB();
    const row = db
      .prepare(`SELECT id, name, email, role, status, totp_secret FROM users WHERE id = ?`)
      .get(pendingUser.id) as
      | { id: number; name: string; email: string; role: string; status: string; totp_secret: string }
      | undefined;

    if (!row || !row.totp_secret) {
      return NextResponse.json({ error: 'Authenticator is not configured.' }, { status: 400 });
    }
    if (String(row.status || 'active') === 'suspended') {
      return NextResponse.json(
        { error: 'Your account has been suspended by an administrator.' },
        { status: 403 }
      );
    }

    if (!verifyTotpCode(String(row.totp_secret), String(code || ''), 1)) {
      return NextResponse.json({ error: 'Invalid 6-digit authenticator code.' }, { status: 401 });
    }

    db.prepare(`UPDATE users SET totp_enabled = 1 WHERE id = ?`).run(pendingUser.id);

    const user = {
      id: Number(row.id),
      name: String(row.name),
      email: String(row.email),
      role: (row.role === 'admin' ? 'admin' : 'user') as 'admin' | 'user',
    };
    const token = await signSession(user);
    const res = NextResponse.json({ user });
    setSessionCookie(res, req, token);
    return res;
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
