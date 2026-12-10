import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { getWebAuthnRp, verifyRegistrationResponse } from '@/lib/webauthn';

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const { challenge_id, credential, device_name } = await req.json();
    const challengeId = String(challenge_id || '');
    const deviceName = String(device_name || 'Passkey').trim().slice(0, 80) || 'Passkey';

    const db = getDB();
    const chRow = db
      .prepare(
        `SELECT id, user_id, challenge, expires_at FROM webauthn_challenges WHERE id = ? AND purpose = 'register'`
      )
      .get(challengeId) as
      | { id: string; user_id: number; challenge: string; expires_at: number }
      | undefined;

    if (!chRow || Number(chRow.user_id) !== user.id || Number(chRow.expires_at) < Date.now()) {
      return NextResponse.json({ error: 'Passkey registration challenge expired.' }, { status: 400 });
    }
    db.prepare(`DELETE FROM webauthn_challenges WHERE id = ?`).run(challengeId);

    const { rpId, origin } = getWebAuthnRp(req);
    const verified = verifyRegistrationResponse({
      credential,
      expectedChallenge: String(chRow.challenge),
      expectedOrigin: origin,
      expectedRpId: rpId,
    });

    db.prepare(
      `INSERT INTO passkey_credentials (user_id, credential_id, public_key_pem, counter, device_name, transports_json)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      user.id,
      verified.credentialId,
      verified.publicKeyPem,
      verified.counter,
      deviceName,
      JSON.stringify(verified.transports || [])
    );

    return NextResponse.json({ ok: true, device_name: deviceName }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to register passkey.' },
      { status: 400 }
    );
  }
}
