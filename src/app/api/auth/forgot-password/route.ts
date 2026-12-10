import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { getDB } from '@/lib/db';
import { isSmtpConfigured, sendSmtpEmail } from '@/lib/smtp';

export async function POST(req: NextRequest) {
  try {
    if (!isSmtpConfigured()) {
      return NextResponse.json(
        { error: 'Email service (SMTP) is not configured on this server.' },
        { status: 503 }
      );
    }

    const { email } = await req.json();
    const cleanEmail = String(email || '').toLowerCase().trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const db = getDB();
    const user = db
      .prepare(`SELECT id, name, email, status FROM users WHERE email = ?`)
      .get(cleanEmail) as { id: number; name: string; email: string; status: string } | undefined;

    if (user && String(user.status || 'active') !== 'suspended') {
      const otp = String(crypto.randomInt(100000, 999999));
      const otpHash = crypto.createHash('sha256').update(otp).digest('hex');
      const expiresAt = Date.now() + 10 * 60 * 1000;

      db.prepare(`UPDATE password_reset_otps SET used = 1 WHERE email = ? AND used = 0`).run(
        cleanEmail
      );
      db.prepare(
        `INSERT INTO password_reset_otps (email, otp_hash, expires_at, used) VALUES (?, ?, ?, 0)`
      ).run(cleanEmail, otpHash, expiresAt);

      await sendSmtpEmail({
        to: user.email,
        subject: 'VidexPulse Password Reset OTP',
        text: `Hi ${user.name},\n\nYour VidexPulse password reset OTP is: ${otp}\n\nThis code expires in 10 minutes. If you did not request this, please ignore this email.`,
        html: `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px;background:#0f172a;color:#e2e8f0;border-radius:12px;">
          <h2 style="margin:0 0 12px;color:#ffffff;">VidexPulse Password Reset</h2>
          <p style="font-size:14px;line-height:1.5;">Hi ${user.name},</p>
          <p style="font-size:14px;line-height:1.5;">Use the following 6-digit OTP to reset your password. It expires in <strong>10 minutes</strong>:</p>
          <div style="margin:20px 0;padding:14px;text-align:center;background:#1e293b;border-radius:8px;font-size:26px;font-weight:bold;letter-spacing:6px;color:#818cf8;">${otp}</div>
          <p style="font-size:12px;color:#94a3b8;">If you did not request a password reset, you can safely ignore this email.</p>
        </div>`,
      });
    }

    return NextResponse.json({
      ok: true,
      message: 'If an active account exists for that email, a 6-digit OTP has been sent.',
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to send reset OTP.' },
      { status: 500 }
    );
  }
}
