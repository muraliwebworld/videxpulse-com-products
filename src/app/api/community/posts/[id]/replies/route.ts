import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { formatReplyRow } from '@/lib/community';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Please sign in to reply.' }, { status: 401 });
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

  try {
    const body = await req.json();
    const content = String(body?.content || '').trim();
    if (content.length < 2 || content.length > 3000) {
      return NextResponse.json(
        { error: 'Reply must be between 2 and 3000 characters.' },
        { status: 400 }
      );
    }

    const info = db
      .prepare(
        `INSERT INTO forum_replies (post_id, user_id, author_name, author_role, content)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(postId, user.id, user.name, user.role, content);

    const row = db
      .prepare(`SELECT * FROM forum_replies WHERE id = ?`)
      .get(Number(info.lastInsertRowid)) as Record<string, unknown>;

    return NextResponse.json({ reply: formatReplyRow(row) }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
