import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { getDB, isRegistrationEnabled } from '@/lib/db';
import { signPending2FA } from '@/lib/auth';
import { buildOtpAuthUri, generateTotpSecret } from '@/lib/totp';
import { generateQrSvg } from '@/lib/qr';

const FIREBASE_JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
);

export async function POST(req: NextRequest) {
  try {
    const projectId = String(process.env.FIREBASE_PROJECT_ID || '').trim();
    if (!projectId) {
      return NextResponse.json(
        { error: 'Firebase Google Sign-In is not configured on this server.' },
        { status: 503 }
      );
    }

    const body = await req.json();
    const idToken = String(body?.idToken || '').trim();
    if (!idToken) {
      return NextResponse.json({ error: 'Firebase ID token is required.' }, { status: 400 });
    }

    const { payload } = await jwtVerify(idToken, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
    });

    const email = String(payload.email || '').toLowerCase().trim();
    const uid = String(payload.sub || '').trim();
    const displayName = String(payload.name || body?.name || email.split('@')[0] || 'VidexPulse User').trim();
    const avatarUrl = String(payload.picture || body?.photoURL || '').trim();

    if (!email || !uid) {
      return NextResponse.json({ error: 'Google account email is required.' }, { status: 400 });
    }

    const db = getDB();
    let row = db
      .prepare(
        `SELECT id, name, email, role, status, totp_secret, totp_enabled FROM users WHERE email = ?`
      )
      .get(email) as
      | {
          id: number;
          name: string;
          email: string;
          role: string;
          status: string;
          totp_secret: string;
          totp_enabled: number;
        }
      | undefined;

    if (row) {
      if (String(row.status || 'active') === 'suspended') {
        return NextResponse.json(
          { error: 'Your account has been suspended by an administrator.' },
          { status: 403 }
        );
      }
      db.prepare(
        `UPDATE users
         SET name = COALESCE(NULLIF(?, ''), name),
             auth_provider = 'google',
             auth_provider_uid = ?,
             avatar_url = COALESCE(NULLIF(?, ''), avatar_url)
         WHERE id = ?`
      ).run(displayName, uid, avatarUrl, row.id);
    } else {
      if (!isRegistrationEnabled()) {
        return NextResponse.json(
          { error: 'Public registration is currently disabled by the administrator.' },
          { status: 403 }
        );
      }
      const randomHash = bcrypt.hashSync(crypto.randomBytes(24).toString('hex'), 10);
      const info = db
        .prepare(
          `INSERT INTO users (name, email, password_hash, role, auth_provider, auth_provider_uid, avatar_url)
           VALUES (?, ?, ?, 'user', 'google', ?, ?)`
        )
        .run(displayName, email, randomHash, uid, avatarUrl);

      row = db
        .prepare(
          `SELECT id, name, email, role, status, totp_secret, totp_enabled FROM users WHERE id = ?`
        )
        .get(Number(info.lastInsertRowid)) as typeof row;
    }

    if (!row) {
      return NextResponse.json({ error: 'Failed to load user account.' }, { status: 500 });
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
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Google Sign-In failed.' },
      { status: 401 }
    );
  }
}
