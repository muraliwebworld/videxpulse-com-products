import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { formatTicketRow, isValidStatus } from '@/lib/support';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }

  const { id } = await context.params;
  const ticketId = Number(id);
  if (!Number.isInteger(ticketId) || ticketId <= 0) {
    return NextResponse.json({ error: 'Invalid ticket ID.' }, { status: 400 });
  }

  const db = getDB();
  const existing = db
    .prepare(`SELECT * FROM support_tickets WHERE id = ?`)
    .get(ticketId) as Record<string, unknown> | undefined;

  if (!existing) {
    return NextResponse.json({ error: 'Ticket not found.' }, { status: 404 });
  }

  try {
    const body = await req.json();
    const status = String(body?.status ?? existing.status).trim().toLowerCase();
    const assignedTo = String(body?.assigned_to ?? existing.assigned_to ?? '').trim().slice(0, 120);
    const adminNotes = String(body?.admin_notes ?? existing.admin_notes ?? '').trim().slice(0, 4000);

    if (!isValidStatus(status)) {
      return NextResponse.json({ error: 'Invalid ticket status.' }, { status: 400 });
    }

    const resolvedAtSql =
      status === 'resolved'
        ? 'COALESCE(resolved_at, CURRENT_TIMESTAMP)'
        : status === 'open' || status === 'pending' || status === 'assigned'
          ? 'NULL'
          : 'resolved_at';
    const closedAtSql =
      status === 'closed'
        ? 'COALESCE(closed_at, CURRENT_TIMESTAMP)'
        : status === 'open' || status === 'pending' || status === 'assigned'
          ? 'NULL'
          : 'closed_at';

    db.prepare(
      `UPDATE support_tickets
       SET status = ?,
           assigned_to = ?,
           admin_notes = ?,
           resolved_at = ${resolvedAtSql},
           closed_at = ${closedAtSql},
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`
    ).run(status, assignedTo, adminNotes, ticketId);

    const updated = db
      .prepare(`SELECT * FROM support_tickets WHERE id = ?`)
      .get(ticketId) as Record<string, unknown>;

    return NextResponse.json({
      ticket: formatTicketRow(updated, { includeAttachments: true }),
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
