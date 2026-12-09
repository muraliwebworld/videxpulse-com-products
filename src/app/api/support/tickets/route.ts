import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import {
  formatTicketRow,
  isValidCategory,
  isValidPriority,
  isValidProduct,
  isValidStatus,
  validateTicketAttachments,
} from '@/lib/support';

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const url = new URL(req.url);
  const statusFilter = (url.searchParams.get('status') || 'all').trim().toLowerCase();
  const productFilter = (url.searchParams.get('product') || 'all').trim().toLowerCase();
  const search = (url.searchParams.get('q') || '').trim().toLowerCase();

  const db = getDB();
  const clauses = ['user_id = ?'];
  const params: Array<string | number> = [user.id];

  if (statusFilter !== 'all' && isValidStatus(statusFilter)) {
    clauses.push('status = ?');
    params.push(statusFilter);
  }
  if (productFilter !== 'all' && isValidProduct(productFilter)) {
    clauses.push('product = ?');
    params.push(productFilter);
  }
  if (search) {
    clauses.push('(LOWER(ticket_number) LIKE ? OR LOWER(title) LIKE ? OR LOWER(description) LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  const rows = db
    .prepare(
      `SELECT * FROM support_tickets WHERE ${clauses.join(' AND ')} ORDER BY updated_at DESC, id DESC LIMIT 100`
    )
    .all(...params) as Array<Record<string, unknown>>;

  return NextResponse.json({
    tickets: rows.map((row) => formatTicketRow(row, { includeAttachments: false })),
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const title = String(body?.title || '').trim();
    const product = String(body?.product || 'control-panel').trim().toLowerCase();
    const category = String(body?.category || 'general').trim().toLowerCase();
    const priority = String(body?.priority || 'normal').trim().toLowerCase();
    const environment = String(body?.environment || '').trim().slice(0, 160);
    const description = String(body?.description || '').trim();

    if (title.length < 4 || title.length > 160) {
      return NextResponse.json(
        { error: 'Ticket subject must be between 4 and 160 characters.' },
        { status: 400 }
      );
    }
    if (!isValidProduct(product)) {
      return NextResponse.json({ error: 'Invalid product selected.' }, { status: 400 });
    }
    if (!isValidCategory(category)) {
      return NextResponse.json({ error: 'Invalid category selected.' }, { status: 400 });
    }
    if (!isValidPriority(priority)) {
      return NextResponse.json({ error: 'Invalid priority selected.' }, { status: 400 });
    }
    if (description.length < 10 || description.length > 8000) {
      return NextResponse.json(
        { error: 'Description must be between 10 and 8000 characters.' },
        { status: 400 }
      );
    }

    let attachments;
    try {
      attachments = validateTicketAttachments(body?.attachments);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Invalid attachments.' },
        { status: 400 }
      );
    }

    const db = getDB();
    const tempNumber = `VP-TMP-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const insertResult = db
      .prepare(
        `INSERT INTO support_tickets (
          ticket_number, user_id, user_name, user_email,
          product, category, priority, title, description, environment,
          status, attachments_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?)`
      )
      .run(
        tempNumber,
        user.id,
        user.name,
        user.email,
        product,
        category,
        priority,
        title,
        description,
        environment,
        JSON.stringify(attachments)
      );

    const insertedId = Number(insertResult.lastInsertRowid);
    const ticketNumber = `VP-${1000 + insertedId}`;
    db.prepare(`UPDATE support_tickets SET ticket_number = ? WHERE id = ?`).run(ticketNumber, insertedId);

    const createdRow = db
      .prepare(`SELECT * FROM support_tickets WHERE id = ?`)
      .get(insertedId) as Record<string, unknown>;

    return NextResponse.json(
      { ticket: formatTicketRow(createdRow, { includeAttachments: true }) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
