import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { setSessionCookie, signSession } from '@/lib/auth';
import { getWebAuthnRp, verifyAuthenticationResponse } from '@/lib/webauthn';

export async function POST(req: NextRequest) {
  try {
    const { challenge_id, credential } = await req.json();
    const challengeId = String(challenge_id || '');
    const credId = String(credential?.id || credential?.rawId || '');
    if (!challengeId || !credId) {
      return NextResponse.json({ error: 'Missing challenge_id or credential.' }, { status: 400 });
    }

    const db = getDB();
    const chRow = db
      .prepare(`SELECT id, user_id, challenge, expires_at FROM webauthn_challenges WHERE id = ? AND purpose = 'login'`)
      .get(challengeId) as
      | { id: string; user_id: number | null; challenge: string; expires_at: number }
      | undefined;

    if (!chRow || Number(chRow.expires_at) < Date.now()) {
      return NextResponse.json({ error: 'Passkey challenge expired. Try again.' }, { status: 400 });
    }
    db.prepare(`DELETE FROM webauthn_challenges WHERE id = ?`).run(challengeId);

    const credRow = db
      .prepare(
        `SELECT p.id, p.user_id, p.public_key_pem, p.counter, u.name, u.email, u.role, u.status
         FROM passkey_credentials p
         JOIN users u ON u.id = p.user_id
         WHERE p.credential_id = ?`
      )
      .get(credId) as
      | {
          id: number;
          user_id: number;
          public_key_pem: string;
          counter: number;
          name: string;
          email: string;
          role: string;
          status: string;
        }
      | undefined;

    if (!credRow) {
      return NextResponse.json({ error: 'Passkey is not registered on this site.' }, { status: 401 });
    }
    if (String(credRow.status || 'active') === 'suspended') {
      return NextResponse.json(
        { error: 'Your account has been suspended by an administrator.' },
        { status: 403 }
      );
    }
    if (chRow.user_id !== null && Number(chRow.user_id) !== Number(credRow.user_id)) {
      return NextResponse.json({ error: 'Passkey does not match the signing-in user.' }, { status: 403 });
    }

    const { rpId, origin } = getWebAuthnRp(req);
    const { counter } = verifyAuthenticationResponse({
      credential,
      expectedChallenge: String(chRow.challenge),
      expectedOrigin: origin,
      expectedRpId: rpId,
      publicKeyPem: String(credRow.public_key_pem),
      prevCounter: Number(credRow.counter || 0),
    });

    db.prepare(`UPDATE passkey_credentials SET counter = ? WHERE id = ?`).run(counter, credRow.id);

    const user = {
      id: Number(credRow.user_id),
      name: String(credRow.name),
      email: String(credRow.email),
      role: (credRow.role === 'admin' ? 'admin' : 'user') as 'admin' | 'user',
    };
    const token = await signSession(user);
    const res = NextResponse.json({ user });
    setSessionCookie(res, req, token);
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Passkey verification failed.' },
      { status: 401 }
    );
  }
}
