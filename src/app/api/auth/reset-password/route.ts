import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { getDB } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { email, otp, new_password } = await req.json();
    const cleanEmail = String(email || '').toLowerCase().trim();
    const cleanOtp = String(otp || '').replace(/\s+/g, '');
    const nextPass = String(new_password || '');

    if (!cleanEmail || !/^\d{6}$/.test(cleanOtp) || nextPass.length < 8) {
      return NextResponse.json(
        { error: 'Valid email, 6-digit OTP, and new password (min 8 chars) are required.' },
        { status: 400 }
      );
    }

    const db = getDB();
    const user = db
      .prepare(`SELECT id, status FROM users WHERE email = ?`)
      .get(cleanEmail) as { id: number; status: string } | undefined;

    if (!user || String(user.status || 'active') === 'suspended') {
      return NextResponse.json({ error: 'Invalid or expired OTP.' }, { status: 400 });
    }

    const otpHash = crypto.createHash('sha256').update(cleanOtp).digest('hex');
    const otpRow = db
      .prepare(
        `SELECT id, otp_hash, expires_at FROM password_reset_otps
         WHERE email = ? AND used = 0
         ORDER BY id DESC LIMIT 1`
      )
      .get(cleanEmail) as { id: number; otp_hash: string; expires_at: number } | undefined;

    if (!otpRow || Number(otpRow.expires_at) < Date.now() || otpRow.otp_hash !== otpHash) {
      return NextResponse.json({ error: 'Invalid or expired OTP.' }, { status: 400 });
    }

    const newHash = bcrypt.hashSync(nextPass, 10);
    db.prepare(`UPDATE password_reset_otps SET used = 1 WHERE id = ?`).run(otpRow.id);
    db.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).run(newHash, user.id);

    return NextResponse.json({
      ok: true,
      message: 'Password reset successfully. Please sign in with your new password.',
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
