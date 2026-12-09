import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { formatTopicRow, slugifyTopic, TOPIC_COLORS } from '@/lib/community';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }

  const { id } = await context.params;
  const topicId = Number(id);
  if (!Number.isInteger(topicId) || topicId <= 0) {
    return NextResponse.json({ error: 'Invalid topic ID.' }, { status: 400 });
  }

  const db = getDB();
  const existing = db
    .prepare(`SELECT * FROM forum_topics WHERE id = ?`)
    .get(topicId) as Record<string, unknown> | undefined;
  if (!existing) {
    return NextResponse.json({ error: 'Topic not found.' }, { status: 404 });
  }

  try {
    const body = await req.json();
    const name = String(body?.name ?? existing.name).trim().slice(0, 80);
    const slug = slugifyTopic(String(body?.slug ?? existing.slug));
    const description = String(body?.description ?? existing.description).trim().slice(0, 300);
    const rawColor = String(body?.color ?? existing.color).trim().toLowerCase();
    const color = (TOPIC_COLORS as readonly string[]).includes(rawColor) ? rawColor : 'indigo';
    const sortOrder = Number.isFinite(Number(body?.sort_order))
      ? Number(body.sort_order)
      : Number(existing.sort_order || 0);
    const isActive =
      body?.is_active !== undefined ? (body.is_active ? 1 : 0) : Number(existing.is_active ?? 1);

    if (name.length < 2 || !slug) {
      return NextResponse.json({ error: 'Valid name and slug are required.' }, { status: 400 });
    }

    const dup = db
      .prepare(`SELECT id FROM forum_topics WHERE slug = ? AND id != ?`)
      .get(slug, topicId);
    if (dup) {
      return NextResponse.json({ error: `Slug "${slug}" is already in use.` }, { status: 409 });
    }

    db.prepare(
      `UPDATE forum_topics
       SET slug = ?, name = ?, description = ?, color = ?, sort_order = ?, is_active = ?
       WHERE id = ?`
    ).run(slug, name, description, color, sortOrder, isActive, topicId);

    const updated = db
      .prepare(
        `SELECT t.*, (SELECT COUNT(*) FROM forum_posts p WHERE p.topic_id = t.id) AS post_count
         FROM forum_topics t WHERE t.id = ?`
      )
      .get(topicId) as Record<string, unknown>;

    return NextResponse.json({ topic: formatTopicRow(updated) });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }

  const { id } = await context.params;
  const topicId = Number(id);
  if (!Number.isInteger(topicId) || topicId <= 0) {
    return NextResponse.json({ error: 'Invalid topic ID.' }, { status: 400 });
  }

  const db = getDB();
  db.prepare(`DELETE FROM forum_topics WHERE id = ?`).run(topicId);
  return NextResponse.json({ ok: true });
}
