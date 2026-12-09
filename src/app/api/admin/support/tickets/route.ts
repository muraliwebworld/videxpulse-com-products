import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { formatTicketRow, isValidProduct, isValidStatus, VALID_STATUSES } from '@/lib/support';

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }

  const url = new URL(req.url);
  const statusFilter = (url.searchParams.get('status') || 'all').trim().toLowerCase();
  const productFilter = (url.searchParams.get('product') || 'all').trim().toLowerCase();
  const search = (url.searchParams.get('q') || '').trim().toLowerCase();

  const db = getDB();
  const clauses: string[] = ['1 = 1'];
  const params: Array<string | number> = [];

  if (statusFilter !== 'all' && isValidStatus(statusFilter)) {
    clauses.push('status = ?');
    params.push(statusFilter);
  }
  if (productFilter !== 'all' && isValidProduct(productFilter)) {
    clauses.push('product = ?');
    params.push(productFilter);
  }
  if (search) {
    clauses.push(
      '(LOWER(ticket_number) LIKE ? OR LOWER(user_email) LIKE ? OR LOWER(user_name) LIKE ? OR LOWER(title) LIKE ?)'
    );
    const like = `%${search}%`;
    params.push(like, like, like, like);
  }

  const rows = db
    .prepare(
      `SELECT * FROM support_tickets WHERE ${clauses.join(' AND ')} ORDER BY updated_at DESC, id DESC LIMIT 200`
    )
    .all(...params) as Array<Record<string, unknown>>;

  const countRows = db
    .prepare(`SELECT status, COUNT(*) as total FROM support_tickets GROUP BY status`)
    .all() as Array<{ status: string; total: number }>;

  const counts: Record<string, number> = { all: 0 };
  for (const st of VALID_STATUSES) {
    counts[st] = 0;
  }
  for (const r of countRows) {
    const st = String(r.status);
    const total = Number(r.total || 0);
    counts[st] = total;
    counts.all += total;
  }

  return NextResponse.json({
    tickets: rows.map((row) => formatTicketRow(row, { includeAttachments: false })),
    counts,
  });
}
