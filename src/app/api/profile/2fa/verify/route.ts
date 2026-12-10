import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { verifyTotpCode } from '@/lib/totp';

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const { code } = await req.json();
    const db = getDB();
    const row = db
      .prepare(`SELECT totp_secret FROM users WHERE id = ?`)
      .get(user.id) as { totp_secret: string } | undefined;

    if (!row || !row.totp_secret) {
      return NextResponse.json({ error: 'Run 2FA setup first.' }, { status: 400 });
    }
    if (!verifyTotpCode(String(row.totp_secret), String(code || ''), 1)) {
      return NextResponse.json({ error: 'Invalid 6-digit authenticator code.' }, { status: 400 });
    }

    db.prepare(`UPDATE users SET totp_enabled = 1 WHERE id = ?`).run(user.id);
    return NextResponse.json({ totp_enabled: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
