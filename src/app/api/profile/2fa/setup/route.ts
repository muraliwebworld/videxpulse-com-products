import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { buildOtpAuthUri, generateTotpSecret } from '@/lib/totp';
import { generateQrSvg } from '@/lib/qr';

export async function POST() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const secret = generateTotpSecret();
  const db = getDB();
  db.prepare(`UPDATE users SET totp_secret = ?, totp_enabled = 0 WHERE id = ?`).run(secret, user.id);

  const uri = buildOtpAuthUri({ secret, email: user.email, issuer: 'VidexPulse' });
  const qrSvg = generateQrSvg(uri, 210);

  return NextResponse.json({
    secret,
    qr_svg: qrSvg,
  });
}
