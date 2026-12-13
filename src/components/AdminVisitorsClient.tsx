'use client';

import React, { useEffect, useState } from 'react';
import { Eye, Globe, RefreshCw, Search, Trash2 } from 'lucide-react';

interface VisitorRow {
  id: number;
  path: string;
  referrer: string;
  ip: string;
  user_agent: string;
  user_email: string;
  created_at: string;
}

interface TopPageRow {
  path: string;
  views: number;
}

export function AdminVisitorsClient() {
  const [visitors, setVisitors] = useState<VisitorRow[]>([]);
  const [topPages, setTopPages] = useState<TopPageRow[]>([]);
  const [totalStored, setTotalStored] = useState(0);
  const [uniqueIps, setUniqueIps] = useState(0);
  const [maxEntries, setMaxEntries] = useState(2000);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async (q = query) => {
    setLoading(true);
    try {
      const url = q.trim()
        ? `/api/admin/visitors?q=${encodeURIComponent(q.trim())}`
        : '/api/admin/visitors';
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setVisitors(data.visitors || []);
        setTopPages(data.top_pages || []);
        setTotalStored(data.total_stored || 0);
        setUniqueIps(data.unique_ips || 0);
        setMaxEntries(data.max_entries || 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearAll = async () => {
    if (!window.confirm('Clear all stored visitor logs?')) return;
    const res = await fetch('/api/admin/visitors', { method: 'DELETE' });
    if (res.ok) await load('');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">Stored Page Views (Cap: {maxEntries})</div>
          <div className="text-2xl font-bold text-white mt-1">
            {totalStored} <span className="text-xs font-normal text-slate-500">/ {maxEntries}</span>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">Unique Visitor IPs</div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">{uniqueIps}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">Most Visited Page</div>
          <div className="text-sm font-mono text-indigo-300 mt-2 truncate">
            {topPages[0] ? `${topPages[0].path} (${topPages[0].views})` : '—'}
          </div>
        </div>
      </div>

      {/* Top Pages */}
      {topPages.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-indigo-400" />
            <span>Top Pages</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            {topPages.map((p) => (
              <div
                key={p.path}
                className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-950 border border-slate-800"
              >
                <span className="font-mono text-slate-200 truncate pr-2">{p.path}</span>
                <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 font-semibold shrink-0">
                  {p.views} views
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(query);
          }}
          className="flex items-center gap-2 flex-1 min-w-[240px] max-w-md"
        >
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by page path, IP, or email..."
              className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
            />
          </div>
          <button
            type="submit"
            className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => load(query)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-600/20 border border-rose-500/30 hover:bg-rose-600/30 text-rose-300"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Logs</span>
          </button>
        </div>
      </div>

      {/* Visitor Logs Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between text-xs font-semibold text-white">
          <span className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-indigo-400" />
            <span>Recent Visitors &amp; Page Views (Latest 300 shown, max {maxEntries} stored)</span>
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400">
                <th className="py-2.5 px-4">Time (UTC)</th>
                <th className="py-2.5 px-4">Page</th>
                <th className="py-2.5 px-4">IP</th>
                <th className="py-2.5 px-4">User</th>
                <th className="py-2.5 px-4">Referrer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {visitors.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500">
                    No visitor logs recorded yet.
                  </td>
                </tr>
              ) : (
                visitors.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-800/40">
                    <td className="py-2.5 px-4 text-slate-400 whitespace-nowrap">{v.created_at}</td>
                    <td className="py-2.5 px-4 font-mono text-indigo-300">{v.path}</td>
                    <td className="py-2.5 px-4 font-mono text-slate-300">{v.ip}</td>
                    <td className="py-2.5 px-4 text-slate-300">{v.user_email || 'Guest'}</td>
                    <td className="py-2.5 px-4 text-slate-500 max-w-xs truncate" title={v.user_agent}>
                      {v.referrer || 'Direct'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
