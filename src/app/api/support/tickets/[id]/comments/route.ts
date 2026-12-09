import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { formatCommentRow, formatTicketRow } from '@/lib/support';

export async function POST(
  req: NextRequest,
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
  const ticket = db
    .prepare(`SELECT * FROM support_tickets WHERE id = ?`)
    .get(ticketId) as Record<string, unknown> | undefined;

  if (!ticket) {
    return NextResponse.json({ error: 'Ticket not found.' }, { status: 404 });
  }
  if (user.role !== 'admin' && Number(ticket.user_id) !== user.id) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }
  if (String(ticket.status) === 'closed' && user.role !== 'admin') {
    return NextResponse.json(
      { error: 'This ticket is closed. Please open a new ticket if you need further help.' },
      { status: 400 }
    );
  }

  try {
    const body = await req.json();
    const message = String(body?.message || '').trim();
    if (message.length < 2 || message.length > 5000) {
      return NextResponse.json(
        { error: 'Reply message must be between 2 and 5000 characters.' },
        { status: 400 }
      );
    }

    const authorRole = user.role === 'admin' ? 'admin' : 'customer';
    const info = db
      .prepare(
        `INSERT INTO support_ticket_comments (ticket_id, author_user_id, author_name, author_role, message)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(ticketId, user.id, user.name, authorRole, message);

    const currentStatus = String(ticket.status);
    let nextStatus = currentStatus;
    if (authorRole === 'admin' && currentStatus === 'open') {
      nextStatus = 'pending';
    } else if (authorRole === 'customer' && (currentStatus === 'pending' || currentStatus === 'resolved')) {
      nextStatus = 'open';
    }

    db.prepare(
      `UPDATE support_tickets SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
    ).run(nextStatus, ticketId);

    const commentRow = db
      .prepare(`SELECT * FROM support_ticket_comments WHERE id = ?`)
      .get(Number(info.lastInsertRowid)) as Record<string, unknown>;
    const updatedTicket = db
      .prepare(`SELECT * FROM support_tickets WHERE id = ?`)
      .get(ticketId) as Record<string, unknown>;

    return NextResponse.json(
      {
        comment: formatCommentRow(commentRow),
        ticket: formatTicketRow(updatedTicket, { includeAttachments: false }),
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
