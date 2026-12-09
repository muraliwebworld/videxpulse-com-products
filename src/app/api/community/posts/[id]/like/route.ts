import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Please sign in to like posts.' }, { status: 401 });
  }

  const { id } = await context.params;
  const postId = Number(id);
  if (!Number.isInteger(postId) || postId <= 0) {
    return NextResponse.json({ error: 'Invalid post ID.' }, { status: 400 });
  }

  const db = getDB();
  const postExists = db.prepare(`SELECT id FROM forum_posts WHERE id = ?`).get(postId);
  if (!postExists) {
    return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
  }

  const existing = db
    .prepare(`SELECT 1 FROM forum_post_likes WHERE post_id = ? AND user_id = ?`)
    .get(postId, user.id);

  let liked = false;
  if (existing) {
    db.prepare(`DELETE FROM forum_post_likes WHERE post_id = ? AND user_id = ?`).run(postId, user.id);
    liked = false;
  } else {
    db.prepare(`INSERT INTO forum_post_likes (post_id, user_id) VALUES (?, ?)`).run(postId, user.id);
    liked = true;
  }

  const countRow = db
    .prepare(`SELECT COUNT(*) as total FROM forum_post_likes WHERE post_id = ?`)
    .get(postId) as { total: number };

  return NextResponse.json({
    liked,
    likes_count: Number(countRow?.total || 0),
  });
}
