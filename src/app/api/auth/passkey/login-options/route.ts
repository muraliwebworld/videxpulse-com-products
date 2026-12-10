import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { getDB } from '@/lib/db';
import { verifyPending2FA } from '@/lib/auth';
import { getWebAuthnRp } from '@/lib/webauthn';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body?.email || '').toLowerCase().trim();
    const pendingToken = String(body?.pending_token || '');

    const db = getDB();
    let targetUserId: number | null = null;

    if (pendingToken) {
      const pending = await verifyPending2FA(pendingToken);
      if (pending) targetUserId = pending.id;
    } else if (email) {
      const userRow = db
        .prepare(`SELECT id FROM users WHERE email = ?`)
        .get(email) as { id: number } | undefined;
      if (userRow) targetUserId = Number(userRow.id);
    }

    let allowCredentials: Array<{ id: string; type: 'public-key'; transports?: string[] }> = [];
    if (targetUserId !== null) {
      const creds = db
        .prepare(`SELECT credential_id, transports_json FROM passkey_credentials WHERE user_id = ?`)
        .all(targetUserId) as Array<{ credential_id: string; transports_json: string }>;
      allowCredentials = creds.map((c) => {
        let transports: string[] = [];
        try {
          transports = JSON.parse(c.transports_json || '[]');
        } catch {
          transports = [];
        }
        return {
          id: String(c.credential_id),
          type: 'public-key' as const,
          ...(transports.length > 0 ? { transports } : {}),
        };
      });
    }

    const challenge = crypto.randomBytes(32).toString('base64url');
    const challengeId = crypto.randomUUID();
    const expiresAt = Date.now() + 5 * 60 * 1000;

    db.prepare(`DELETE FROM webauthn_challenges WHERE expires_at < ?`).run(Date.now());
    db.prepare(
      `INSERT INTO webauthn_challenges (id, user_id, purpose, challenge, expires_at) VALUES (?, ?, 'login', ?, ?)`
    ).run(challengeId, targetUserId, challenge, expiresAt);

    const { rpId } = getWebAuthnRp(req);

    return NextResponse.json({
      challenge_id: challengeId,
      options: {
        challenge,
        rpId,
        timeout: 60000,
        userVerification: 'preferred',
        ...(allowCredentials.length > 0 ? { allowCredentials } : {}),
      },
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
