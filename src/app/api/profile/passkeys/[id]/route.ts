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
  const passkeyId = Number(id);
  if (!Number.isInteger(passkeyId) || passkeyId <= 0) {
    return NextResponse.json({ error: 'Invalid passkey ID.' }, { status: 400 });
  }

  const db = getDB();
  db.prepare(`DELETE FROM passkey_credentials WHERE id = ? AND user_id = ?`).run(passkeyId, user.id);
  return NextResponse.json({ ok: true });
}
