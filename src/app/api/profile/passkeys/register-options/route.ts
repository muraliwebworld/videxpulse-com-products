import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { getWebAuthnRp } from '@/lib/webauthn';

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const db = getDB();
  const existingCreds = db
    .prepare(`SELECT credential_id FROM passkey_credentials WHERE user_id = ?`)
    .all(user.id) as Array<{ credential_id: string }>;

  const challenge = crypto.randomBytes(32).toString('base64url');
  const challengeId = crypto.randomUUID();
  const expiresAt = Date.now() + 5 * 60 * 1000;

  db.prepare(`DELETE FROM webauthn_challenges WHERE expires_at < ?`).run(Date.now());
  db.prepare(
    `INSERT INTO webauthn_challenges (id, user_id, purpose, challenge, expires_at) VALUES (?, ?, 'register', ?, ?)`
  ).run(challengeId, user.id, challenge, expiresAt);

  const { rpId } = getWebAuthnRp(req);

  return NextResponse.json({
    challenge_id: challengeId,
    options: {
      challenge,
      rp: { name: 'VidexPulse', id: rpId },
      user: {
        id: Buffer.from(String(user.id), 'utf8').toString('base64url'),
        name: user.email,
        displayName: user.name,
      },
      pubKeyCredParams: [
        { type: 'public-key', alg: -7 },
        { type: 'public-key', alg: -257 },
      ],
      timeout: 60000,
      authenticatorSelection: {
        residentKey: 'preferred',
        userVerification: 'preferred',
      },
      excludeCredentials: existingCreds.map((c) => ({
        id: String(c.credential_id),
        type: 'public-key',
      })),
    },
  });
}
