'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Heart,
  MessageSquare,
  Send,
  Trash2,
} from 'lucide-react';
import type { SessionUser } from '@/lib/auth';
import type { ForumPostDTO, ForumTopicDTO } from '@/lib/community';

const TOPIC_BADGE_CLASSES: Record<string, string> = {
  indigo: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  sky: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  rose: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

function initials(name: string): string {
  const parts = String(name || 'U').trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
}

export function CommunityForumClient({
  initialUser,
  registrationEnabled,
  topics,
  initialPosts,
  activeTopicSlug,
}: {
  initialUser: SessionUser | null;
  registrationEnabled: boolean;
  topics: ForumTopicDTO[];
  initialPosts: ForumPostDTO[];
  activeTopicSlug?: string;
}) {
  const defaultTopicId =
    topics.find((t) => t.slug === activeTopicSlug)?.id || topics[0]?.id || 0;

  const [posts, setPosts] = useState<ForumPostDTO[]>(initialPosts);
  const [topicId, setTopicId] = useState<number>(defaultTopicId);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [postBusy, setPostBusy] = useState(false);
  const [postError, setPostError] = useState('');

  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  const [replyBusyId, setReplyBusyId] = useState<number | null>(null);
  const [likeBusyId, setLikeBusyId] = useState<number | null>(null);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setPostBusy(true);
    setPostError('');
    try {
      const res = await fetch('/api/community/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic_id: topicId,
          title,
          content,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPostError(data.error || 'Failed to publish post.');
        return;
      }
      setTitle('');
      setContent('');
      if (!activeTopicSlug || data.post.topic_slug === activeTopicSlug) {
        setPosts((prev) => [data.post, ...prev]);
      }
    } finally {
      setPostBusy(false);
    }
  };

  const handleToggleLike = async (postId: number) => {
    if (!initialUser) return;
    setLikeBusyId(postId);
    try {
      const res = await fetch(`/api/community/posts/${postId}/like`, {
        method: 'POST',
      });
      if (res.ok) {
        const data = await res.json();
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? {
                  ...p,
                  liked_by_me: Boolean(data.liked),
                  likes_count: Number(data.likes_count),
                }
              : p
          )
        );
      }
    } finally {
      setLikeBusyId(null);
    }
  };

  const handleDeletePost = async (postId: number) => {
    if (!confirm('Delete this post and all its replies?')) return;
    const res = await fetch(`/api/community/posts/${postId}`, { method: 'DELETE' });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    }
  };

  const handleAddReply = async (e: React.FormEvent, postId: number) => {
    e.preventDefault();
    const draft = (replyDrafts[postId] || '').trim();
    if (!draft) return;
    setReplyBusyId(postId);
    try {
      const res = await fetch(`/api/community/posts/${postId}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: draft }),
      });
      const data = await res.json();
      if (res.ok && data.reply) {
        setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId ? { ...p, replies: [...p.replies, data.reply] } : p
          )
        );
      }
    } finally {
      setReplyBusyId(null);
    }
  };

  const handleDeleteReply = async (postId: number, replyId: number) => {
    if (!confirm('Delete this reply?')) return;
    const res = await fetch(`/api/community/replies/${replyId}`, { method: 'DELETE' });
    if (res.ok) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, replies: p.replies.filter((r) => r.id !== replyId) }
            : p
        )
      );
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Topics Sidebar */}
      <aside className="lg:col-span-1 space-y-3">
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-2">
            Forum Topics
          </h2>
          <Link
            href="/community"
            className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition ${
              !activeTopicSlug
                ? 'bg-indigo-600 text-white'
                : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
            }`}
          >
            <span>All Activity</span>
          </Link>
          {topics.map((t) => {
            const isActive = activeTopicSlug === t.slug;
            return (
              <Link
                key={t.id}
                href={`/community/topics/${t.slug}`}
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <span className="truncate">{t.name}</span>
                {t.post_count !== undefined && (
                  <span
                    className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] ${
                      isActive ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {t.post_count}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </aside>

      {/* Main Activity Stream */}
      <div className="lg:col-span-3 space-y-6">
        {/* Composer */}
        {initialUser ? (
          <form
            onSubmit={handleCreatePost}
            className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white text-xs">
                  {initials(initialUser.name)}
                </div>
                <span className="text-slate-300">
                  Posting as <strong className="text-white">{initialUser.name}</strong>
                </span>
              </div>
              <select
                value={topicId}
                onChange={(e) => setTopicId(Number(e.target.value))}
                className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200"
              >
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    Topic: {t.name}
                  </option>
                ))}
              </select>
            </div>

            <input
              type="text"
              maxLength={160}
              placeholder="Optional headline..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
            />
            <textarea
              required
              rows={3}
              minLength={3}
              maxLength={5000}
              placeholder="Share a tip, question, or discussion with the VidexPulse community..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
            />

            {postError && <p className="text-rose-400">{postError}</p>}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={postBusy || topics.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{postBusy ? 'Posting...' : 'Post to Forum'}</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="text-slate-300">
              Sign in to publish posts, reply to threads, and like community updates.
            </div>
            <div className="flex items-center gap-2.5">
              <Link
                href="/login"
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
              >
                Sign In
              </Link>
              {registrationEnabled && (
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
                >
                  Register
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Posts Feed */}
        {posts.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 text-center text-xs text-slate-400">
            No posts in this topic yet. Start the conversation above!
          </div>
        ) : (
          <div className="space-y-5">
            {posts.map((post) => {
              const canDeletePost =
                Boolean(initialUser) &&
                (initialUser!.role === 'admin' || initialUser!.id === post.user_id);
              const badgeCls =
                TOPIC_BADGE_CLASSES[post.topic_color] || TOPIC_BADGE_CLASSES.indigo;

              return (
                <article
                  key={post.id}
                  className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-4"
                >
                  {/* Post Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-indigo-300 text-xs">
                        {initials(post.author_name)}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-white">{post.author_name}</span>
                          {post.author_role === 'admin' && (
                            <span className="px-1.5 py-0.5 rounded bg-indigo-600 text-[10px] font-medium text-white">
                              Team
                            </span>
                          )}
                          <Link
                            href={`/community/topics/${post.topic_slug}`}
                            className={`px-2 py-0.5 rounded-full border text-[10px] font-medium ${badgeCls}`}
                          >
                            {post.topic_name}
                          </Link>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{post.created_at}</div>
                      </div>
                    </div>

                    {canDeletePost && (
                      <button
                        type="button"
                        onClick={() => handleDeletePost(post.id)}
                        title="Delete post"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-950/50 border border-rose-500/30 text-rose-300 hover:bg-rose-900/50 text-[11px]"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>

                  {/* Post Content */}
                  <div className="space-y-1.5">
                    {post.title && (
                      <h3 className="text-base font-bold text-white">{post.title}</h3>
                    )}
                    <p className="text-xs sm:text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                      {post.content}
                    </p>
                  </div>

                  {/* Like & Reply Counts */}
                  <div className="flex items-center gap-4 pt-2 border-t border-slate-800/80 text-xs">
                    <button
                      type="button"
                      disabled={!initialUser || likeBusyId === post.id}
                      onClick={() => handleToggleLike(post.id)}
                      title={initialUser ? 'Like post' : 'Sign in to like'}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition disabled:opacity-60 ${
                        post.liked_by_me
                          ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${post.liked_by_me ? 'fill-rose-400 text-rose-400' : ''}`}
                      />
                      <span>{post.likes_count}</span>
                    </button>
                    <div className="inline-flex items-center gap-1.5 text-slate-400">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>
                        {post.replies.length} {post.replies.length === 1 ? 'Reply' : 'Replies'}
                      </span>
                    </div>
                  </div>

                  {/* Replies Thread */}
                  <div className="space-y-2.5 pl-4 border-l-2 border-slate-800">
                    {post.replies.map((reply) => {
                      const canDeleteReply =
                        Boolean(initialUser) &&
                        (initialUser!.role === 'admin' || initialUser!.id === reply.user_id);

                      return (
                        <div
                          key={reply.id}
                          className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 space-y-1 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-white">{reply.author_name}</span>
                              {reply.author_role === 'admin' && (
                                <span className="px-1.5 py-0.5 rounded bg-indigo-600 text-[10px] text-white">
                                  Team
                                </span>
                              )}
                              <span className="text-[11px] text-slate-500">{reply.created_at}</span>
                            </div>
                            {canDeleteReply && (
                              <button
                                type="button"
                                onClick={() => handleDeleteReply(post.id, reply.id)}
                                className="text-slate-500 hover:text-rose-400"
                                title="Delete reply"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                          <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">
                            {reply.content}
                          </p>
                        </div>
                      );
                    })}

                    {initialUser && (
                      <form
                        onSubmit={(e) => handleAddReply(e, post.id)}
                        className="flex gap-2 pt-1 text-xs"
                      >
                        <input
                          type="text"
                          required
                          minLength={2}
                          maxLength={3000}
                          placeholder="Write a reply..."
                          value={replyDrafts[post.id] || ''}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                          }
                          className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
                        />
                        <button
                          type="submit"
                          disabled={replyBusyId === post.id}
                          className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-white font-medium transition disabled:opacity-50"
                        >
                          {replyBusyId === post.id ? '...' : 'Reply'}
                        </button>
                      </form>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
