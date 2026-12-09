'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, PlusCircle, Trash2 } from 'lucide-react';
import { TOPIC_COLORS, type ForumTopicDTO } from '@/lib/community';

export function AdminForumTopicsClient() {
  const [topics, setTopics] = useState<ForumTopicDTO[]>([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState<string>('indigo');
  const [sortOrder, setSortOrder] = useState(10);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const loadTopics = async () => {
    const res = await fetch('/api/admin/community/topics');
    if (res.ok) {
      const data = await res.json();
      setTopics(data.topics || []);
    }
  };

  useEffect(() => {
    loadTopics();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/admin/community/topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          slug: slug.trim() || undefined,
          description,
          color,
          sort_order: sortOrder,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || 'Failed to create topic.');
        return;
      }
      setName('');
      setSlug('');
      setDescription('');
      setMsg(`Topic "${data.topic.name}" created.`);
      await loadTopics();
    } finally {
      setBusy(false);
    }
  };

  const handleToggleActive = async (topic: ForumTopicDTO) => {
    const res = await fetch(`/api/admin/community/topics/${topic.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !topic.is_active }),
    });
    if (res.ok) {
      await loadTopics();
    }
  };

  const handleDelete = async (topic: ForumTopicDTO) => {
    if (!confirm(`Delete topic "${topic.name}" and all its posts?`)) return;
    const res = await fetch(`/api/admin/community/topics/${topic.id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      await loadTopics();
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-xs"
      >
        <h2 className="text-sm font-semibold text-white">Create Community Forum Topic</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-slate-400 mb-1">Topic Name</label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              placeholder="e.g. Docker & n8n"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">URL Slug (optional)</label>
            <input
              type="text"
              placeholder="auto-generated"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Badge Color</label>
            <select
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
            >
              {TOPIC_COLORS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Sort Order</label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-slate-400 mb-1">Description (used for SEO &amp; Topic Page)</label>
          <input
            type="text"
            maxLength={300}
            placeholder="Short description of what customers can discuss in this topic..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
          />
        </div>

        {msg && <p className="text-indigo-300">{msg}</p>}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold disabled:opacity-50"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{busy ? 'Creating...' : 'Create Topic'}</span>
        </button>
      </form>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-2 pr-4">Topic</th>
              <th className="py-2 pr-4">Slug</th>
              <th className="py-2 pr-4">Posts</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {topics.map((t) => (
              <tr key={t.id}>
                <td className="py-3 pr-4">
                  <div className="font-semibold text-white">{t.name}</div>
                  {t.description && (
                    <div className="text-[11px] text-slate-400 max-w-md truncate">
                      {t.description}
                    </div>
                  )}
                </td>
                <td className="py-3 pr-4 font-mono text-indigo-300">
                  <Link
                    href={`/community/topics/${t.slug}`}
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    <span>/community/topics/{t.slug}</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </td>
                <td className="py-3 pr-4 text-slate-300">{t.post_count ?? 0}</td>
                <td className="py-3 pr-4">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(t)}
                    className={`px-2.5 py-1 rounded-md border text-[11px] font-medium ${
                      t.is_active
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    {t.is_active ? 'Active' : 'Hidden'}
                  </button>
                </td>
                <td className="py-3">
                  <button
                    type="button"
                    onClick={() => handleDelete(t)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-950/50 border border-rose-500/30 text-rose-300 hover:bg-rose-900/50"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
