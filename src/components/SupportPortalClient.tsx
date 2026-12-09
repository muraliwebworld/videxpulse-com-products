'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  LifeBuoy,
  MessageSquare,
  Paperclip,
  PlusCircle,
  Search,
  Send,
  X,
} from 'lucide-react';
import type { SessionUser } from '@/lib/auth';
import {
  MAX_ATTACHMENTS,
  MAX_ATTACHMENT_BYTES,
  VALID_CATEGORIES,
  VALID_PRIORITIES,
  VALID_PRODUCTS,
  VALID_STATUSES,
  type SupportAttachment,
  type SupportCommentDTO,
  type SupportTicketDTO,
} from '@/lib/support';

const STATUS_BADGES: Record<string, string> = {
  open: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  assigned: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  resolved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  closed: 'bg-slate-700/40 text-slate-300 border-slate-600/40',
};

function productLabel(value: string): string {
  return VALID_PRODUCTS.find((p) => p.value === value)?.label || value;
}

export function SupportPortalClient({
  initialUser,
  registrationEnabled,
}: {
  initialUser: SessionUser | null;
  registrationEnabled: boolean;
}) {
  const [tickets, setTickets] = useState<SupportTicketDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [productFilter, setProductFilter] = useState('all');
  const [search, setSearch] = useState('');

  // New ticket form state
  const [showNewForm, setShowNewForm] = useState(false);
  const [product, setProduct] = useState('control-panel');
  const [category, setCategory] = useState('installation');
  const [priority, setPriority] = useState('normal');
  const [environment, setEnvironment] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<SupportAttachment[]>([]);
  const [formMsg, setFormMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Active ticket thread modal
  const [activeTicket, setActiveTicket] = useState<SupportTicketDTO | null>(null);
  const [comments, setComments] = useState<SupportCommentDTO[]>([]);
  const [replyText, setReplyText] = useState('');
  const [replyBusy, setReplyBusy] = useState(false);
  const [replyError, setReplyError] = useState('');

  const loadTickets = async () => {
    if (!initialUser) return;
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== 'all') qs.set('status', statusFilter);
      if (productFilter !== 'all') qs.set('product', productFilter);
      if (search.trim()) qs.set('q', search.trim());
      const res = await fetch(`/api/support/tickets?${qs.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setTickets(data.tickets || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUser, statusFilter, productFilter]);

  const openTicketDetail = async (ticketId: number) => {
    setReplyError('');
    setReplyText('');
    const res = await fetch(`/api/support/tickets/${ticketId}`);
    if (res.ok) {
      const data = await res.json();
      setActiveTicket(data.ticket);
      setComments(data.comments || []);
    }
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    setFormMsg('');
    if (attachments.length + files.length > MAX_ATTACHMENTS) {
      setFormMsg(`You can attach up to ${MAX_ATTACHMENTS} screenshots per ticket.`);
      return;
    }

    const next: SupportAttachment[] = [];
    for (const f of files) {
      if (!/^image\/(png|jpeg|jpg|webp|gif)$/i.test(f.type)) {
        setFormMsg(`${f.name}: only PNG, JPEG, WebP, or GIF images are allowed.`);
        return;
      }
      if (f.size >= MAX_ATTACHMENT_BYTES) {
        setFormMsg(`${f.name}: image must be smaller than 1 MB.`);
        return;
      }
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(f);
      });
      next.push({
        name: f.name,
        mimeType: f.type,
        sizeBytes: f.size,
        dataUrl,
      });
    }
    setAttachments((prev) => [...prev, ...next]);
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormMsg('');
    try {
      const res = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product,
          category,
          priority,
          environment,
          title,
          description,
          attachments,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormMsg(data.error || 'Failed to submit support ticket.');
        return;
      }
      setTitle('');
      setDescription('');
      setEnvironment('');
      setAttachments([]);
      setShowNewForm(false);
      await loadTickets();
      if (data.ticket?.id) {
        await openTicketDetail(data.ticket.id);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handlePostReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    setReplyBusy(true);
    setReplyError('');
    try {
      const res = await fetch(`/api/support/tickets/${activeTicket.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: replyText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReplyError(data.error || 'Failed to send reply.');
        return;
      }
      setReplyText('');
      setComments((prev) => [...prev, data.comment]);
      if (data.ticket) {
        setActiveTicket((prev) => (prev ? { ...prev, status: data.ticket.status } : prev));
      }
      await loadTickets();
    } finally {
      setReplyBusy(false);
    }
  };

  if (!initialUser) {
    return (
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-8 text-center space-y-4">
        <LifeBuoy className="w-10 h-10 text-indigo-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">Sign In to Access VidexPulse Support</h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
          Open support tickets for AI Web Hosting Control Panel, VidexPulse Cloud, SDKs, WordPress plugins, or Expense Tracker, attach screenshots, and track team responses.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/login"
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
          >
            Sign In to Support
          </Link>
          {registrationEnabled && (
            <Link
              href="/register"
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200"
            >
              Create Free Account
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs text-slate-400">
          Signed in as <strong className="text-white">{initialUser.name}</strong> ({initialUser.email})
        </div>
        <button
          type="button"
          onClick={() => setShowNewForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{showNewForm ? 'Close Ticket Form' : 'Open New Support Ticket'}</span>
        </button>
      </div>

      {/* New Ticket Form */}
      {showNewForm && (
        <form
          onSubmit={handleCreateTicket}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-white">Create Support Ticket</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Product</label>
              <select
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
              >
                {VALID_PRODUCTS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
              >
                {VALID_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white uppercase"
              >
                {VALID_PRIORITIES.map((pr) => (
                  <option key={pr} value={pr}>
                    {pr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Subject</label>
              <input
                type="text"
                required
                minLength={4}
                maxLength={160}
                placeholder="Brief summary of the issue"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">OS / App Version (Optional)</label>
              <input
                type="text"
                maxLength={160}
                placeholder="e.g. Ubuntu 24.04 • Control Panel v1.0.0"
                value={environment}
                onChange={(e) => setEnvironment(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block text-slate-400 mb-1">Description</label>
            <textarea
              required
              rows={5}
              minLength={10}
              maxLength={8000}
              placeholder="Include steps to reproduce, error logs, or configuration details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
            />
          </div>

          <div className="space-y-2 text-xs">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:border-indigo-500/40 cursor-pointer">
              <Paperclip className="w-3.5 h-3.5 text-indigo-400" />
              <span>Attach Screenshots (max {MAX_ATTACHMENTS}, &lt; 1 MB each)</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                multiple
                onChange={handleFilePick}
                className="hidden"
              />
            </label>

            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1">
                {attachments.map((att, idx) => (
                  <div
                    key={`${att.name}-${idx}`}
                    className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5"
                  >
                    <span className="text-slate-300 truncate max-w-[160px]">{att.name}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setAttachments((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-slate-400 hover:text-rose-400"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {formMsg && <p className="text-xs text-rose-400">{formMsg}</p>}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Submitting...' : 'Submit Ticket'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center gap-3 text-xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') loadTickets();
            }}
            placeholder="Search by VP-1001 or subject..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
          />
        </div>
        <select
          value={productFilter}
          onChange={(e) => setProductFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200"
        >
          <option value="all">All Products</option>
          {VALID_PRODUCTS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 uppercase"
        >
          <option value="all">All Statuses</option>
          {VALID_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={loadTickets}
          className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium"
        >
          Refresh
        </button>
      </div>

      {/* Tickets List */}
      <div className="space-y-3">
        {loading ? (
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
            Loading your support tickets...
          </div>
        ) : tickets.length === 0 ? (
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
            No support tickets found. Click <strong>Open New Support Ticket</strong> above if you need assistance.
          </div>
        ) : (
          tickets.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => openTicketDetail(t.id)}
              className="w-full text-left bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 transition"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <code className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-indigo-300 font-semibold">
                    {t.ticket_number}
                  </code>
                  <span
                    className={`px-2 py-0.5 rounded-full border text-[11px] font-medium uppercase ${
                      STATUS_BADGES[t.status] || STATUS_BADGES.open
                    }`}
                  >
                    {t.status}
                  </span>
                  <span className="text-slate-400">{productLabel(t.product)}</span>
                  <span className="text-slate-500">• {t.priority.toUpperCase()}</span>
                </div>
                <h3 className="text-sm font-semibold text-white">{t.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-1">{t.description}</p>
              </div>
              <div className="text-right text-[11px] text-slate-400 space-y-1">
                <div>Updated: {t.updated_at}</div>
                <div className="inline-flex items-center gap-1 text-indigo-400 font-medium">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>View Thread</span>
                </div>
              </div>
            </button>
          ))
        )}
      </div>

      {/* Ticket Detail & Thread Modal */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-800 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <code className="text-indigo-300 font-semibold">{activeTicket.ticket_number}</code>
                  <span
                    className={`px-2 py-0.5 rounded-full border text-[11px] font-medium uppercase ${
                      STATUS_BADGES[activeTicket.status] || STATUS_BADGES.open
                    }`}
                  >
                    {activeTicket.status}
                  </span>
                  <span className="text-slate-400">{productLabel(activeTicket.product)}</span>
                  {activeTicket.assigned_to && (
                    <span className="text-slate-400">• Assigned: {activeTicket.assigned_to}</span>
                  )}
                </div>
                <h3 className="text-base font-bold text-white">{activeTicket.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTicket(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>
                    <strong className="text-white">{activeTicket.user_name}</strong> •{' '}
                    {activeTicket.category}
                    {activeTicket.environment ? ` • ${activeTicket.environment}` : ''}
                  </span>
                  <span>{activeTicket.created_at}</span>
                </div>
                <p className="text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {activeTicket.description}
                </p>
                {activeTicket.attachments && activeTicket.attachments.length > 0 && (
                  <div className="flex flex-wrap gap-3 pt-2">
                    {activeTicket.attachments.map((att, i) => (
                      <a
                        key={`${att.name}-${i}`}
                        href={att.dataUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block border border-slate-800 rounded-lg overflow-hidden hover:border-indigo-500/50"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={att.dataUrl}
                          alt={att.name}
                          className="h-24 w-auto object-cover"
                        />
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {activeTicket.admin_notes && (
                <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-xl p-4 space-y-1">
                  <div className="text-[11px] font-semibold text-indigo-300">
                    Official Resolution / Staff Note
                  </div>
                  <p className="text-slate-200 whitespace-pre-wrap">{activeTicket.admin_notes}</p>
                </div>
              )}

              {/* Comments Thread */}
              <div className="space-y-3">
                <h4 className="font-semibold text-slate-300">Conversation ({comments.length})</h4>
                {comments.length === 0 ? (
                  <p className="text-slate-500">No replies yet.</p>
                ) : (
                  comments.map((c) => (
                    <div
                      key={c.id}
                      className={`rounded-xl p-3.5 border space-y-1 ${
                        c.author_role === 'admin'
                          ? 'bg-indigo-950/25 border-indigo-500/30'
                          : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-white">
                          {c.author_name}{' '}
                          {c.author_role === 'admin' && (
                            <span className="ml-1 px-1.5 py-0.5 rounded bg-indigo-600 text-[10px] text-white">
                              Support Team
                            </span>
                          )}
                        </span>
                        <span className="text-slate-500">{c.created_at}</span>
                      </div>
                      <p className="text-slate-200 whitespace-pre-wrap leading-relaxed">
                        {c.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {activeTicket.status !== 'closed' && (
              <form
                onSubmit={handlePostReply}
                className="p-4 border-t border-slate-800 space-y-2 text-xs"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    minLength={2}
                    placeholder="Write a reply to the support team..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="flex-1 px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
                  />
                  <button
                    type="submit"
                    disabled={replyBusy}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{replyBusy ? 'Sending...' : 'Reply'}</span>
                  </button>
                </div>
                {replyError && <p className="text-rose-400">{replyError}</p>}
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
