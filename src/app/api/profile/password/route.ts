import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const { current_password, new_password } = await req.json();
    const cur = String(current_password || '');
    const next = String(new_password || '');

    if (!cur || next.length < 8) {
      return NextResponse.json(
        { error: 'Current password and new password (min 8 chars) are required.' },
        { status: 400 }
      );
    }

    const db = getDB();
    const row = db
      .prepare(`SELECT password_hash FROM users WHERE id = ?`)
      .get(user.id) as { password_hash: string } | undefined;

    if (!row || !bcrypt.compareSync(cur, row.password_hash)) {
      return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 401 });
    }

    const nextHash = bcrypt.hashSync(next, 10);
    db.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).run(nextHash, user.id);

    return NextResponse.json({ status: 'Password updated successfully.' });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
