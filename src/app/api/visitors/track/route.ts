import { NextRequest, NextResponse } from 'next/server';
import { getDB, MAX_VISITOR_ENTRIES } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawPath = typeof body.path === 'string' ? body.path.trim() : '/';
    const path = rawPath.slice(0, 500) || '/';
    if (path.startsWith('/api/')) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const referrer = typeof body.referrer === 'string' ? body.referrer.trim().slice(0, 500) : '';
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip')?.trim() ||
      'unknown';
    const userAgent = (req.headers.get('user-agent') || '').slice(0, 500);
    const user = await getCurrentUser().catch(() => null);
    const userEmail = user?.email || '';

    const db = getDB();
    db.prepare(
      `INSERT INTO visitor_logs (path, referrer, ip, user_agent, user_email) VALUES (?, ?, ?, ?, ?)`
    ).run(path, referrer, ip, userAgent, userEmail);

    // Keep at most MAX_VISITOR_ENTRIES (2000) most recent visitor entries
    db.prepare(
      `DELETE FROM visitor_logs WHERE id NOT IN (SELECT id FROM visitor_logs ORDER BY id DESC LIMIT ?)`
    ).run(MAX_VISITOR_ENTRIES);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
