import { NextRequest, NextResponse } from 'next/server';
import { getDB, MAX_VISITOR_ENTRIES } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const db = getDB();
  const q = (req.nextUrl.searchParams.get('q') || '').trim();

  const countRow = db.prepare(`SELECT COUNT(*) as total, COUNT(DISTINCT ip) as unique_ips FROM visitor_logs`).get() as {
    total: number;
    unique_ips: number;
  };

  const topPages = db
    .prepare(`SELECT path, COUNT(*) as views FROM visitor_logs GROUP BY path ORDER BY views DESC LIMIT 10`)
    .all() as Array<{ path: string; views: number }>;

  let visitors;
  if (q) {
    const like = `%${q}%`;
    visitors = db
      .prepare(
        `SELECT id, path, referrer, ip, user_agent, user_email, created_at FROM visitor_logs
         WHERE path LIKE ? OR ip LIKE ? OR user_email LIKE ? OR referrer LIKE ?
         ORDER BY id DESC LIMIT 300`
      )
      .all(like, like, like, like);
  } else {
    visitors = db
      .prepare(
        `SELECT id, path, referrer, ip, user_agent, user_email, created_at FROM visitor_logs ORDER BY id DESC LIMIT 300`
      )
      .all();
  }

  return NextResponse.json({
    total_stored: Number(countRow?.total || 0),
    unique_ips: Number(countRow?.unique_ips || 0),
    max_entries: MAX_VISITOR_ENTRIES,
    top_pages: topPages,
    visitors,
  });
}

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const db = getDB();
  db.exec(`DELETE FROM visitor_logs`);
  return NextResponse.json({ status: 'cleared' });
}
