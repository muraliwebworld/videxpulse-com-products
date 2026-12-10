import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }

  const { id } = await context.params;
  const targetId = Number(id);
  if (!Number.isInteger(targetId) || targetId <= 0) {
    return NextResponse.json({ error: 'Invalid user ID.' }, { status: 400 });
  }
  if (targetId === admin.id) {
    return NextResponse.json({ error: 'You cannot suspend your own account.' }, { status: 400 });
  }

  try {
    const { status } = await req.json();
    const nextStatus = status === 'suspended' ? 'suspended' : 'active';
    const db = getDB();
    db.prepare(`UPDATE users SET status = ? WHERE id = ?`).run(nextStatus, targetId);
    return NextResponse.json({ ok: true, id: targetId, status: nextStatus });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
