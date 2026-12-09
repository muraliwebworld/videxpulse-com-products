import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { formatCommentRow, formatTicketRow } from '@/lib/support';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const { id } = await context.params;
  const ticketId = Number(id);
  if (!Number.isInteger(ticketId) || ticketId <= 0) {
    return NextResponse.json({ error: 'Invalid ticket ID.' }, { status: 400 });
  }

  const db = getDB();
  const row = db
    .prepare(`SELECT * FROM support_tickets WHERE id = ?`)
    .get(ticketId) as Record<string, unknown> | undefined;

  if (!row) {
    return NextResponse.json({ error: 'Ticket not found.' }, { status: 404 });
  }
  if (user.role !== 'admin' && Number(row.user_id) !== user.id) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  const commentRows = db
    .prepare(
      `SELECT * FROM support_ticket_comments WHERE ticket_id = ? ORDER BY created_at ASC, id ASC`
    )
    .all(ticketId) as Array<Record<string, unknown>>;

  return NextResponse.json({
    ticket: formatTicketRow(row, { includeAttachments: true }),
    comments: commentRows.map((c) => formatCommentRow(c)),
  });
}
