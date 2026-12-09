import { getDB } from '@/lib/db';
import {
  formatPostRow,
  formatReplyRow,
  formatTopicRow,
  type ForumPostDTO,
  type ForumReplyDTO,
  type ForumTopicDTO,
} from '@/lib/community';

export function listActiveForumTopics(): ForumTopicDTO[] {
  const db = getDB();
  const rows = db
    .prepare(
      `SELECT t.*,
              (SELECT COUNT(*) FROM forum_posts p WHERE p.topic_id = t.id) AS post_count
       FROM forum_topics t
       WHERE t.is_active = 1
       ORDER BY t.sort_order ASC, t.id ASC`
    )
    .all() as Array<Record<string, unknown>>;

  return rows.map((row) => formatTopicRow(row));
}

export function getForumTopicBySlug(slug: string): ForumTopicDTO | null {
  const db = getDB();
  const row = db
    .prepare(
      `SELECT t.*,
              (SELECT COUNT(*) FROM forum_posts p WHERE p.topic_id = t.id) AS post_count
       FROM forum_topics t
       WHERE t.slug = ? AND t.is_active = 1`
    )
    .get(slug) as Record<string, unknown> | undefined;

  return row ? formatTopicRow(row) : null;
}

export function listForumPosts(options: {
  topicSlug?: string;
  currentUserId?: number | null;
  limit?: number;
} = {}): ForumPostDTO[] {
  const db = getDB();
  const viewerId = options.currentUserId ?? -1;
  const limit = Math.min(Math.max(options.limit ?? 50, 1), 100);
  const clauses = ['t.is_active = 1'];
  const params: Array<string | number> = [viewerId];

  if (options.topicSlug) {
    clauses.push('t.slug = ?');
    params.push(options.topicSlug);
  }
  params.push(limit);

  const postRows = db
    .prepare(
      `SELECT p.*,
              t.slug AS topic_slug,
              t.name AS topic_name,
              t.color AS topic_color,
              (SELECT COUNT(*) FROM forum_post_likes l WHERE l.post_id = p.id) AS likes_count,
              EXISTS(SELECT 1 FROM forum_post_likes l WHERE l.post_id = p.id AND l.user_id = ?) AS liked_by_me
       FROM forum_posts p
       JOIN forum_topics t ON t.id = p.topic_id
       WHERE ${clauses.join(' AND ')}
       ORDER BY p.created_at DESC, p.id DESC
       LIMIT ?`
    )
    .all(...params) as Array<Record<string, unknown>>;

  if (postRows.length === 0) {
    return [];
  }

  const postIds = postRows.map((p) => Number(p.id));
  const placeholders = postIds.map(() => '?').join(', ');
  const replyRows = db
    .prepare(
      `SELECT * FROM forum_replies WHERE post_id IN (${placeholders}) ORDER BY created_at ASC, id ASC`
    )
    .all(...postIds) as Array<Record<string, unknown>>;

  const repliesByPost = new Map<number, ForumReplyDTO[]>();
  for (const r of replyRows) {
    const formatted = formatReplyRow(r);
    const list = repliesByPost.get(formatted.post_id) || [];
    list.push(formatted);
    repliesByPost.set(formatted.post_id, list);
  }

  return postRows.map((p) => formatPostRow(p, repliesByPost.get(Number(p.id)) || []));
}
