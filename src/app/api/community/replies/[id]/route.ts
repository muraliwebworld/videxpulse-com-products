import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const { id } = await context.params;
  const replyId = Number(id);
  if (!Number.isInteger(replyId) || replyId <= 0) {
    return NextResponse.json({ error: 'Invalid reply ID.' }, { status: 400 });
  }

  const db = getDB();
  const reply = db
    .prepare(`SELECT id, user_id FROM forum_replies WHERE id = ?`)
    .get(replyId) as { id: number; user_id: number } | undefined;

  if (!reply) {
    return NextResponse.json({ error: 'Reply not found.' }, { status: 404 });
  }
  if (user.role !== 'admin' && Number(reply.user_id) !== user.id) {
    return NextResponse.json({ error: 'Only the reply owner or an admin can delete this reply.' }, { status: 403 });
  }

  db.prepare(`DELETE FROM forum_replies WHERE id = ?`).run(replyId);
  return NextResponse.json({ ok: true });
}
