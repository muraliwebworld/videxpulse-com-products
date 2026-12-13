'use client';

import React, { useEffect, useState } from 'react';
import { Download, Eye, LifeBuoy, MessageSquare, Package, Trash2, Upload, Users } from 'lucide-react';
import { AdminSupportClient } from '@/components/AdminSupportClient';
import { AdminForumTopicsClient } from '@/components/AdminForumTopicsClient';
import { AdminUsersClient } from '@/components/AdminUsersClient';
import { AdminVisitorsClient } from '@/components/AdminVisitorsClient';

interface BuildRow {
  id: number;
  version: string;
  filename: string;
  size_bytes: number;
  sha256: string;
  notes: string;
  is_latest: number;
  uploaded_by: string;
  created_at: string;
}

interface DownloadRow {
  id: number;
  user_email: string;
  ip: string;
  version: string;
  filename: string;
  created_at: string;
}

export function AdminBuildsClient() {
  const [builds, setBuilds] = useState<BuildRow[]>([]);
  const [downloads, setDownloads] = useState<DownloadRow[]>([]);
  const [usersCount, setUsersCount] = useState(0);
  const [activeTab, setActiveTab] = useState<'builds' | 'support' | 'topics' | 'users' | 'visitors'>('builds');
  const [registrationEnabled, setRegistrationEnabled] = useState(true);
  const [togglingReg, setTogglingReg] = useState(false);
  const [version, setVersion] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [installScript, setInstallScript] = useState<{
    exists: boolean;
    size_bytes: number;
    sha256: string;
    updated_at: string;
  } | null>(null);
  const [scriptFile, setScriptFile] = useState<File | null>(null);
  const [scriptBusy, setScriptBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const [buildsRes, settingsRes] = await Promise.all([
      fetch('/api/admin/builds'),
      fetch('/api/admin/settings'),
    ]);
    if (buildsRes.ok) {
      const data = await buildsRes.json();
      setBuilds(data.builds || []);
      setDownloads(data.downloads || []);
      setUsersCount(data.users_count || 0);
      setInstallScript(data.install_script || null);
    }
    if (settingsRes.ok) {
      const sData = await settingsRes.json();
      setRegistrationEnabled(Boolean(sData.registration_enabled));
    }
  };

  const toggleRegistration = async () => {
    setTogglingReg(true);
    setMsg('');
    try {
      const nextValue = !registrationEnabled;
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registration_enabled: nextValue }),
      });
      if (res.ok) {
        const data = await res.json();
        setRegistrationEnabled(Boolean(data.registration_enabled));
        setMsg(`Public registration ${data.registration_enabled ? 'enabled' : 'disabled'}.`);
      } else {
        setMsg('Failed to update registration setting.');
      }
    } finally {
      setTogglingReg(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !version) return;
    setBusy(true);
    setMsg('');
    try {
      const fd = new FormData();
      fd.append('version', version);
      fd.append('notes', notes);
      fd.append('file', file);
      const res = await fetch('/api/admin/builds', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok) {
        setMsg(`Uploaded build ${data.build.version} (${data.build.filename}).`);
        setVersion('');
        setNotes('');
        setFile(null);
        await load();
      } else {
        setMsg(`Upload failed: ${data.error}`);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleUploadScript = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scriptFile) return;
    setScriptBusy(true);
    setMsg('');
    try {
      const fd = new FormData();
      fd.append('kind', 'install_script');
      fd.append('file', scriptFile);
      const res = await fetch('/api/admin/builds', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok) {
        setMsg('Uploaded install.sh successfully (now live at /install-scripts/install.sh).');
        setScriptFile(null);
        await load();
      } else {
        setMsg(`install.sh upload failed: ${data.error}`);
      }
    } finally {
      setScriptBusy(false);
    }
  };

  const deleteBuild = async (id: number) => {
    const res = await fetch(`/api/admin/builds?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      setMsg('Build deleted.');
      await load();
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">VidexPulse Admin — Build Releases</h1>
          <p className="text-xs text-slate-400">
            Upload Control Panel build files securely to <code className="text-indigo-300">/app/data/builds/</code>. Only logged-in users can download.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-300 flex items-center gap-3">
            <span>
              Public Registration:{' '}
              <strong className={registrationEnabled ? 'text-emerald-400' : 'text-amber-400'}>
                {registrationEnabled ? 'Enabled' : 'Disabled'}
              </strong>
            </span>
            <button
              type="button"
              disabled={togglingReg}
              onClick={toggleRegistration}
              className={`px-2.5 py-1 rounded-md font-medium transition disabled:opacity-50 ${
                registrationEnabled
                  ? 'bg-amber-600/20 text-amber-300 border border-amber-500/30 hover:bg-amber-600/30'
                  : 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-600/30'
              }`}
            >
              {togglingReg ? 'Saving...' : registrationEnabled ? 'Disable' : 'Enable'}
            </button>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-300">
            Registered Users: <strong className="text-white">{usersCount}</strong>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('builds')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium transition ${
            activeTab === 'builds'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>Build Releases &amp; Settings</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('support')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium transition ${
            activeTab === 'support'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
          }`}
        >
          <LifeBuoy className="w-3.5 h-3.5" />
          <span>Support Tickets</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('topics')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium transition ${
            activeTab === 'topics'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Community Topics</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium transition ${
            activeTab === 'users'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Customers &amp; Users</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('visitors')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium transition ${
            activeTab === 'visitors'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Visitors</span>
        </button>
      </div>

      {activeTab === 'support' ? (
        <AdminSupportClient />
      ) : activeTab === 'topics' ? (
        <AdminForumTopicsClient />
      ) : activeTab === 'users' ? (
        <AdminUsersClient />
      ) : activeTab === 'visitors' ? (
        <AdminVisitorsClient />
      ) : (
        <>
      <form onSubmit={handleUpload} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-xs">
        <h2 className="text-sm font-semibold text-white">Upload New Control Panel Build</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-slate-400 mb-1">Version</label>
            <input
              type="text"
              required
              placeholder="v0.2.0"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Release Notes (optional)</label>
            <input
              type="text"
              placeholder="Added TOTP 2FA, Trivy & Native Apps"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Build Binary / Archive</label>
            <input
              type="file"
              required
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-slate-300"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold disabled:opacity-50"
        >
          <Upload className="w-4 h-4" />
          <span>{busy ? 'Uploading...' : 'Upload & Set as Latest'}</span>
        </button>

        {msg && <p className="text-indigo-300">{msg}</p>}
      </form>

      <form onSubmit={handleUploadScript} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-white">Upload <code className="text-indigo-300">install.sh</code> Bootstrap Script</h2>
            <p className="text-slate-400 mt-0.5">
              Stored securely in <code className="text-indigo-300">/app/data/builds/install.sh</code> and served publicly via <code className="text-slate-200">GET /install-scripts/install.sh</code> for one-line <code className="text-slate-200">curl</code> installs.
            </p>
          </div>
          {installScript?.exists && (
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-[11px]">
              Active • {(installScript.size_bytes / 1024).toFixed(1)} KB • SHA256: {installScript.sha256.slice(0, 12)}…
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[240px]">
            <label className="block text-slate-400 mb-1">Select install.sh</label>
            <input
              type="file"
              required
              accept=".sh,text/x-shellscript,text/plain"
              onChange={(e) => setScriptFile(e.target.files?.[0] || null)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300"
            />
          </div>
          <button
            type="submit"
            disabled={scriptBusy}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            <span>{scriptBusy ? 'Uploading...' : 'Upload install.sh'}</span>
          </button>
        </div>
      </form>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 text-xs font-semibold text-slate-300">
          Uploaded Builds
        </div>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 uppercase text-[11px]">
              <th className="py-2.5 px-4">Version</th>
              <th className="py-2.5 px-4">Filename</th>
              <th className="py-2.5 px-4">Size</th>
              <th className="py-2.5 px-4">SHA-256</th>
              <th className="py-2.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {builds.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-500">No builds uploaded yet.</td>
              </tr>
            ) : (
              builds.map((b) => (
                <tr key={b.id} className="hover:bg-slate-800/40">
                  <td className="py-2.5 px-4 font-mono text-white">
                    {b.version} {b.is_latest ? <span className="ml-1 text-[10px] text-emerald-400">(latest)</span> : null}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-slate-300">{b.filename}</td>
                  <td className="py-2.5 px-4 text-slate-400">{(b.size_bytes / (1024 * 1024)).toFixed(2)} MB</td>
                  <td className="py-2.5 px-4 font-mono text-slate-500">{b.sha256.slice(0, 16)}…</td>
                  <td className="py-2.5 px-4 text-right">
                    <button onClick={() => deleteBuild(b.id)} className="text-slate-400 hover:text-rose-400 p-1">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <form onSubmit={handleUploadScript} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-white">Upload <code className="text-indigo-300">install.sh</code> Bootstrap Script</h2>
            <p className="text-slate-400 mt-0.5">
              Stored securely in <code className="text-indigo-300">/app/data/builds/install.sh</code> and served publicly via <code className="text-slate-200">GET /install-scripts/install.sh</code> for one-line <code className="text-slate-200">curl</code> installs.
            </p>
          </div>
          {installScript?.exists && (
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-[11px]">
              Active • {(installScript.size_bytes / 1024).toFixed(1)} KB • SHA256: {installScript.sha256.slice(0, 12)}…
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[240px]">
            <label className="block text-slate-400 mb-1">Select install.sh</label>
            <input
              type="file"
              required
              accept=".sh,text/x-shellscript,text/plain"
              onChange={(e) => setScriptFile(e.target.files?.[0] || null)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300"
            />
          </div>
          <button
            type="submit"
            disabled={scriptBusy}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            <span>{scriptBusy ? 'Uploading...' : 'Upload install.sh'}</span>
          </button>
        </div>
      </form>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 text-xs font-semibold text-slate-300 flex items-center gap-2">
          <Download className="w-4 h-4 text-indigo-400" />
          <span>Recent Customer Downloads</span>
        </div>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 uppercase text-[11px]">
              <th className="py-2.5 px-4">Customer Email</th>
              <th className="py-2.5 px-4">Version</th>
              <th className="py-2.5 px-4">IP</th>
              <th className="py-2.5 px-4">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {downloads.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-6 text-center text-slate-500">No downloads recorded yet.</td>
              </tr>
            ) : (
              downloads.map((d) => (
                <tr key={d.id} className="hover:bg-slate-800/40">
                  <td className="py-2.5 px-4 text-white">{d.user_email}</td>
                  <td className="py-2.5 px-4 font-mono text-indigo-300">{d.version}</td>
                  <td className="py-2.5 px-4 font-mono text-slate-400">{d.ip}</td>
                  <td className="py-2.5 px-4 text-slate-400">{d.created_at}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
        </>
      )}
    </div>
  );
}
