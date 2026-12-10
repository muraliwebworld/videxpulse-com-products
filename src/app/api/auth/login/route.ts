import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getDB } from '@/lib/db';
import { signPending2FA } from '@/lib/auth';
import { buildOtpAuthUri, generateTotpSecret } from '@/lib/totp';
import { generateQrSvg } from '@/lib/qr';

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
      .prepare(
        `SELECT id, name, email, password_hash, role, status, totp_secret, totp_enabled FROM users WHERE email = ?`
      )
      .get(cleanEmail) as
      | {
          id: number;
          name: string;
          email: string;
          password_hash: string;
          role: string;
          status: string;
          totp_secret: string;
          totp_enabled: number;
        }
      | undefined;

    if (!row || !bcrypt.compareSync(plainPass, row.password_hash)) {
      console.warn(
        `[auth/login] Failed login for ${cleanEmail}: ${!row ? 'user not found' : 'password mismatch'}`
      );
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }
    if (String(row.status || 'active') === 'suspended') {
      return NextResponse.json(
        { error: 'Your account has been suspended by an administrator.' },
        { status: 403 }
      );
    }

    const user = {
      id: Number(row.id),
      name: String(row.name),
      email: String(row.email),
      role: (row.role === 'admin' ? 'admin' : 'user') as 'admin' | 'user',
    };

    const passkeyRow = db
      .prepare(`SELECT COUNT(*) as total FROM passkey_credentials WHERE user_id = ?`)
      .get(user.id) as { total: number };
    const hasPasskey = Number(passkeyRow?.total || 0) > 0;

    const pendingToken = await signPending2FA(user);
    const totpEnrolled = Boolean(Number(row.totp_enabled || 0)) && Boolean(row.totp_secret);

    if (!totpEnrolled) {
      let secret = String(row.totp_secret || '').trim();
      if (!secret) {
        secret = generateTotpSecret();
        db.prepare(`UPDATE users SET totp_secret = ? WHERE id = ?`).run(secret, user.id);
      }
      const otpUri = buildOtpAuthUri({ secret, email: user.email, issuer: 'VidexPulse' });
      const qrSvg = generateQrSvg(otpUri, 200);

      return NextResponse.json({
        requires_2fa: true,
        totp_enrolled: false,
        has_passkey: hasPasskey,
        pending_token: pendingToken,
        setup_secret: secret,
        setup_qr_svg: qrSvg,
        user,
      });
    }

    return NextResponse.json({
      requires_2fa: true,
      totp_enrolled: true,
      has_passkey: hasPasskey,
      pending_token: pendingToken,
      user,
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
