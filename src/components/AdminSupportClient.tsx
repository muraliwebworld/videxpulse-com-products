'use client';

import React, { useEffect, useState } from 'react';
import { Search, Send, X } from 'lucide-react';
import {
  VALID_PRODUCTS,
  VALID_STATUSES,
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

export function AdminSupportClient() {
  const [tickets, setTickets] = useState<SupportTicketDTO[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({ all: 0 });
  const [statusFilter, setStatusFilter] = useState('all');
  const [productFilter, setProductFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  // Modal state
  const [activeTicket, setActiveTicket] = useState<SupportTicketDTO | null>(null);
  const [comments, setComments] = useState<SupportCommentDTO[]>([]);
  const [editStatus, setEditStatus] = useState('open');
  const [editAssignedTo, setEditAssignedTo] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyBusy, setReplyBusy] = useState(false);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== 'all') qs.set('status', statusFilter);
      if (productFilter !== 'all') qs.set('product', productFilter);
      if (search.trim()) qs.set('q', search.trim());
      const res = await fetch(`/api/admin/support/tickets?${qs.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setTickets(data.tickets || []);
        setCounts(data.counts || { all: 0 });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, productFilter]);

  const openManageModal = async (ticketId: number) => {
    setSaveMsg('');
    setReplyText('');
    const res = await fetch(`/api/support/tickets/${ticketId}`);
    if (res.ok) {
      const data = await res.json();
      setActiveTicket(data.ticket);
      setComments(data.comments || []);
      setEditStatus(data.ticket.status);
      setEditAssignedTo(data.ticket.assigned_to || '');
      setEditNotes(data.ticket.admin_notes || '');
    }
  };

  const handleSaveTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket) return;
    setSaving(true);
    setSaveMsg('');
    try {
      const res = await fetch(`/api/admin/support/tickets/${activeTicket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: editStatus,
          assigned_to: editAssignedTo,
          admin_notes: editNotes,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setActiveTicket(data.ticket);
        setSaveMsg('Ticket updated.');
        await loadTickets();
      } else {
        setSaveMsg(data.error || 'Failed to update ticket.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePostReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    setReplyBusy(true);
    try {
      const res = await fetch(`/api/support/tickets/${activeTicket.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: replyText }),
      });
      const data = await res.json();
      if (res.ok) {
        setReplyText('');
        setComments((prev) => [...prev, data.comment]);
        if (data.ticket) {
          setEditStatus(data.ticket.status);
          setActiveTicket((prev) => (prev ? { ...prev, status: data.ticket.status } : prev));
        }
        await loadTickets();
      }
    } finally {
      setReplyBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Pills */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {(['all', ...VALID_STATUSES] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg border font-medium uppercase transition ${
              statusFilter === st
                ? 'bg-indigo-600 border-indigo-500 text-white'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            {st} ({counts[st] ?? 0})
          </button>
        ))}
      </div>

      {/* Search & Product Filter */}
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') loadTickets();
            }}
            placeholder="Search by VP-..., customer email, or title..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
          />
        </div>
        <select
          value={productFilter}
          onChange={(e) => setProductFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-200"
        >
          <option value="all">All Products</option>
          {VALID_PRODUCTS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={loadTickets}
          className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium"
        >
          Refresh
        </button>
      </div>

      {/* Tickets Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-2 pr-4">Ticket</th>
              <th className="py-2 pr-4">Customer</th>
              <th className="py-2 pr-4">Product</th>
              <th className="py-2 pr-4">Subject</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 pr-4">Updated</th>
              <th className="py-2">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-6 text-slate-500">
                  Loading support tickets...
                </td>
              </tr>
            ) : tickets.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-slate-500">
                  No support tickets found.
                </td>
              </tr>
            ) : (
              tickets.map((t) => (
                <tr key={t.id}>
                  <td className="py-3 pr-4">
                    <code className="text-indigo-300 font-semibold">{t.ticket_number}</code>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="text-white font-medium">{t.user_name}</div>
                    <div className="text-[11px] text-slate-400">{t.user_email}</div>
                  </td>
                  <td className="py-3 pr-4 text-slate-300">{productLabel(t.product)}</td>
                  <td className="py-3 pr-4 text-slate-200 max-w-xs truncate">{t.title}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-medium uppercase ${
                        STATUS_BADGES[t.status] || STATUS_BADGES.open
                      }`}
                    >
                      {t.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-slate-400">{t.updated_at}</td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => openManageModal(t.id)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-600/30 font-medium"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Manage Ticket Modal */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-800 flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-indigo-300 font-semibold">
                  {activeTicket.ticket_number} • {productLabel(activeTicket.product)} •{' '}
                  {activeTicket.user_email}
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
                <div className="text-[11px] text-slate-400">
                  Category: <strong className="text-slate-200">{activeTicket.category}</strong> •
                  Priority: <strong className="text-slate-200 uppercase">{activeTicket.priority}</strong>
                  {activeTicket.environment ? ` • Env: ${activeTicket.environment}` : ''}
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
                        className="block border border-slate-800 rounded-lg overflow-hidden"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={att.dataUrl} alt={att.name} className="h-24 w-auto object-cover" />
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* Admin Controls */}
              <form
                onSubmit={handleSaveTicket}
                className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Ticket Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white uppercase"
                    >
                      {VALID_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Assigned To</label>
                    <input
                      type="text"
                      value={editAssignedTo}
                      onChange={(e) => setEditAssignedTo(e.target.value)}
                      placeholder="e.g. Support Engineer"
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Official Resolution / Staff Note</label>
                  <textarea
                    rows={2}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Visible to customer as official resolution note..."
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-emerald-400">{saveMsg}</span>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>

              {/* Conversation Thread */}
              <div className="space-y-3">
                <h4 className="font-semibold text-slate-300">Conversation ({comments.length})</h4>
                {comments.map((c) => (
                  <div
                    key={c.id}
                    className={`rounded-xl p-3 border space-y-1 ${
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
                    <p className="text-slate-200 whitespace-pre-wrap">{c.message}</p>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handlePostReply} className="p-4 border-t border-slate-800 flex gap-2 text-xs">
              <input
                type="text"
                required
                minLength={2}
                placeholder="Post a reply to the customer..."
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
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
