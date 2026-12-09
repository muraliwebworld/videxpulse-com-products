export interface ForumTopicDTO {
  id: number;
  slug: string;
  name: string;
  description: string;
  color: string;
  sort_order: number;
  is_active: boolean;
  post_count?: number;
  created_at: string;
}

export interface ForumReplyDTO {
  id: number;
  post_id: number;
  user_id: number;
  author_name: string;
  author_role: string;
  content: string;
  created_at: string;
}

export interface ForumPostDTO {
  id: number;
  topic_id: number;
  topic_slug: string;
  topic_name: string;
  topic_color: string;
  user_id: number;
  author_name: string;
  author_role: string;
  title: string;
  content: string;
  likes_count: number;
  liked_by_me: boolean;
  replies: ForumReplyDTO[];
  created_at: string;
  updated_at: string;
}

export const TOPIC_COLORS = ['indigo', 'amber', 'emerald', 'sky', 'rose'] as const;

export function slugifyTopic(input: string): string {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function formatTopicRow(row: Record<string, unknown>): ForumTopicDTO {
  return {
    id: Number(row.id),
    slug: String(row.slug || ''),
    name: String(row.name || ''),
    description: String(row.description || ''),
    color: String(row.color || 'indigo'),
    sort_order: Number(row.sort_order || 0),
    is_active: Boolean(Number(row.is_active ?? 1)),
    post_count: row.post_count !== undefined ? Number(row.post_count) : undefined,
    created_at: String(row.created_at || ''),
  };
}

export function formatReplyRow(row: Record<string, unknown>): ForumReplyDTO {
  return {
    id: Number(row.id),
    post_id: Number(row.post_id),
    user_id: Number(row.user_id),
    author_name: String(row.author_name || ''),
    author_role: String(row.author_role || 'user'),
    content: String(row.content || ''),
    created_at: String(row.created_at || ''),
  };
}

export function formatPostRow(
  row: Record<string, unknown>,
  replies: ForumReplyDTO[] = []
): ForumPostDTO {
  return {
    id: Number(row.id),
    topic_id: Number(row.topic_id),
    topic_slug: String(row.topic_slug || ''),
    topic_name: String(row.topic_name || ''),
    topic_color: String(row.topic_color || 'indigo'),
    user_id: Number(row.user_id),
    author_name: String(row.author_name || ''),
    author_role: String(row.author_role || 'user'),
    title: String(row.title || ''),
    content: String(row.content || ''),
    likes_count: Number(row.likes_count || 0),
    liked_by_me: Boolean(Number(row.liked_by_me || 0)),
    replies,
    created_at: String(row.created_at || ''),
    updated_at: String(row.updated_at || ''),
  };
}
