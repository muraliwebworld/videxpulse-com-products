import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { formatPostRow } from '@/lib/community';
import { listForumPosts } from '@/lib/community-queries';

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  const url = new URL(req.url);
  const topicSlug = (url.searchParams.get('topic') || '').trim().toLowerCase() || undefined;

  const posts = listForumPosts({
    topicSlug,
    currentUserId: user?.id ?? null,
    limit: 60,
  });

  return NextResponse.json({ posts });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Please sign in to post in the community forum.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const topicId = Number(body?.topic_id);
    const title = String(body?.title || '').trim().slice(0, 160);
    const content = String(body?.content || '').trim();

    if (!Number.isInteger(topicId) || topicId <= 0) {
      return NextResponse.json({ error: 'Please select a valid topic.' }, { status: 400 });
    }
    if (content.length < 3 || content.length > 5000) {
      return NextResponse.json(
        { error: 'Post content must be between 3 and 5000 characters.' },
        { status: 400 }
      );
    }

    const db = getDB();
    const topic = db
      .prepare(`SELECT id, slug, name, color FROM forum_topics WHERE id = ? AND is_active = 1`)
      .get(topicId) as { id: number; slug: string; name: string; color: string } | undefined;

    if (!topic) {
      return NextResponse.json({ error: 'Selected topic was not found or is inactive.' }, { status: 404 });
    }

    const info = db
      .prepare(
        `INSERT INTO forum_posts (topic_id, user_id, author_name, author_role, title, content)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(topicId, user.id, user.name, user.role, title, content);

    const row = db
      .prepare(
        `SELECT p.*,
                t.slug AS topic_slug,
                t.name AS topic_name,
                t.color AS topic_color,
                0 AS likes_count,
                0 AS liked_by_me
         FROM forum_posts p
         JOIN forum_topics t ON t.id = p.topic_id
         WHERE p.id = ?`
      )
      .get(Number(info.lastInsertRowid)) as Record<string, unknown>;

    return NextResponse.json({ post: formatPostRow(row, []) }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
