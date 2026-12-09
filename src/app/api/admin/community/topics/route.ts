import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { formatTopicRow, slugifyTopic, TOPIC_COLORS } from '@/lib/community';

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }

  const db = getDB();
  const rows = db
    .prepare(
      `SELECT t.*,
              (SELECT COUNT(*) FROM forum_posts p WHERE p.topic_id = t.id) AS post_count
       FROM forum_topics t
       ORDER BY t.sort_order ASC, t.id ASC`
    )
    .all() as Array<Record<string, unknown>>;

  return NextResponse.json({
    topics: rows.map((r) => formatTopicRow(r)),
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const name = String(body?.name || '').trim().slice(0, 80);
    const rawSlug = String(body?.slug || name);
    const slug = slugifyTopic(rawSlug);
    const description = String(body?.description || '').trim().slice(0, 300);
    const rawColor = String(body?.color || 'indigo').trim().toLowerCase();
    const color = (TOPIC_COLORS as readonly string[]).includes(rawColor) ? rawColor : 'indigo';
    const sortOrder = Number.isFinite(Number(body?.sort_order)) ? Number(body.sort_order) : 10;

    if (name.length < 2 || !slug) {
      return NextResponse.json(
        { error: 'Topic name and valid slug are required.' },
        { status: 400 }
      );
    }

    const db = getDB();
    const existing = db.prepare(`SELECT id FROM forum_topics WHERE slug = ?`).get(slug);
    if (existing) {
      return NextResponse.json(
        { error: `A topic with slug "${slug}" already exists.` },
        { status: 409 }
      );
    }

    const info = db
      .prepare(
        `INSERT INTO forum_topics (slug, name, description, color, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, 1)`
      )
      .run(slug, name, description, color, sortOrder);

    const row = db
      .prepare(`SELECT *, 0 AS post_count FROM forum_topics WHERE id = ?`)
      .get(Number(info.lastInsertRowid)) as Record<string, unknown>;

    return NextResponse.json({ topic: formatTopicRow(row) }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
