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
  const postId = Number(id);
  if (!Number.isInteger(postId) || postId <= 0) {
    return NextResponse.json({ error: 'Invalid post ID.' }, { status: 400 });
  }

  const db = getDB();
  const post = db
    .prepare(`SELECT id, user_id FROM forum_posts WHERE id = ?`)
    .get(postId) as { id: number; user_id: number } | undefined;

  if (!post) {
    return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
  }
  if (user.role !== 'admin' && Number(post.user_id) !== user.id) {
    return NextResponse.json({ error: 'Only the post owner or an admin can delete this post.' }, { status: 403 });
  }

  db.prepare(`DELETE FROM forum_posts WHERE id = ?`).run(postId);
  return NextResponse.json({ ok: true });
}
