import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getDB } from '@/lib/db';
import { SESSION_COOKIE, signSession } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const cleanEmail = String(email || '').toLowerCase().trim();
    const plainPass = String(password || '');

    if (!cleanEmail || !plainPass) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const db = getDB();
    const row = db
      .prepare(`SELECT id, name, email, password_hash, role FROM users WHERE email = ?`)
      .get(cleanEmail) as
      | { id: number; name: string; email: string; password_hash: string; role: string }
      | undefined;

    if (!row || !bcrypt.compareSync(plainPass, row.password_hash)) {
      console.warn(
        `[auth/login] Failed login for ${cleanEmail}: ${!row ? 'user not found' : 'password mismatch'}`
      );
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const user = {
      id: row.id,
      name: row.name,
      email: row.email,
      role: (row.role === 'admin' ? 'admin' : 'user') as 'admin' | 'user',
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
