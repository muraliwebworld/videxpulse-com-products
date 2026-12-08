import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getDB, isRegistrationEnabled } from '@/lib/db';
import { SESSION_COOKIE, signSession } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    if (!isRegistrationEnabled()) {
      return NextResponse.json(
        { error: 'Public registration is currently disabled by the administrator.' },
        { status: 403 }
      );
    }
    const { name, email, password } = await req.json();
    const cleanEmail = String(email || '').toLowerCase().trim();
    const cleanName = String(name || '').trim();
    const plainPass = String(password || '');

    if (!cleanName || !cleanEmail || plainPass.length < 8) {
      return NextResponse.json(
        { error: 'Name, valid email, and password (min 8 chars) are required.' },
        { status: 400 }
      );
    }

    const db = getDB();
    const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(cleanEmail);
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const hash = bcrypt.hashSync(plainPass, 10);
    const info = db
      .prepare(`INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'user')`)
      .run(cleanName, cleanEmail, hash);

    const user = {
      id: Number(info.lastInsertRowid),
      name: cleanName,
      email: cleanEmail,
      role: 'user' as const,
    };
    const token = await signSession(user);

    const isHttps =
      req.headers.get('x-forwarded-proto')?.split(',')[0].trim() === 'https' ||
      req.nextUrl.protocol === 'https:';

    const res = NextResponse.json({ user });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps,
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
