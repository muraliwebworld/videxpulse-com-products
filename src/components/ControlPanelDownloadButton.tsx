'use client';

import React, { useEffect, useState } from 'react';
import { Download, Lock, ShieldCheck, X } from 'lucide-react';
import type { SessionUser } from '@/lib/auth';

interface BuildInfo {
  version: string;
  filename: string;
  size_bytes: number;
  sha256: string;
}

export function ControlPanelDownloadButton({
  initialUser,
  latestBuild,
}: {
  initialUser: SessionUser | null;
  latestBuild: BuildInfo | null;
}) {
  const [user, setUser] = useState<SessionUser | null>(initialUser);
  const [modalOpen, setModalOpen] = useState(false);
  const [registrationEnabled, setRegistrationEnabled] = useState(true);
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch('/api/auth/registration-status')
      .then((res) => (res.ok ? res.json() : { registration_enabled: true }))
      .then((data) => {
        const enabled = Boolean(data.registration_enabled);
        setRegistrationEnabled(enabled);
        if (!enabled) {
          setMode('login');
        }
      })
      .catch(() => {});
  }, []);

  const triggerDownload = () => {
    window.location.href = '/api/builds/latest/download';
  };

  const handleClick = () => {
    if (!user) {
      setModalOpen(true);
      return;
    }
    triggerDownload();
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload = mode === 'register' ? { name, email, password } : { email, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed');
        return;
      }
      if (data.requires_2fa) {
        window.location.href = '/login';
        return;
      }
      setUser(data.user);
      setModalOpen(false);
      triggerDownload();
      setTimeout(() => window.location.reload(), 800);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={handleClick}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition cursor-pointer"
        >
          {user ? <Download className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
          <span>
            {latestBuild
              ? `Download Control Panel (${latestBuild.version})`
              : 'Download Web Hosting Control Panel'}
          </span>
        </button>

        {!user && (
          <span className="text-xs text-slate-400">
            Free account required to download build binary
          </span>
        )}
      </div>

      {latestBuild && (
        <div className="text-[11px] font-mono text-slate-400 bg-slate-900/70 border border-slate-800 rounded-lg px-3 py-2 inline-block">
          File: <span className="text-slate-200">{latestBuild.filename}</span> •{' '}
          {(latestBuild.size_bytes / (1024 * 1024)).toFixed(2)} MB • SHA256:{' '}
          <span className="text-indigo-300">{latestBuild.sha256.slice(0, 16)}…</span>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-400" />
                  <span>{mode === 'register' ? 'Register to Download' : 'Sign In to Download'}</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Create a free VidexPulse account or sign in to download the Control Panel build.
                </p>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {registrationEnabled ? (
              <div className="flex bg-slate-950 border border-slate-800 rounded-lg p-1 text-xs">
                <button
                  type="button"
                  onClick={() => { setMode('register'); setError(''); }}
                  className={`flex-1 py-1.5 rounded-md font-medium ${mode === 'register' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(''); }}
                  className={`flex-1 py-1.5 rounded-md font-medium ${mode === 'login' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                >
                  Already Registered? Sign In
                </button>
              </div>
            ) : (
              <div className="text-xs text-amber-300 bg-amber-950/60 border border-amber-500/40 rounded-lg px-3 py-2">
                Public registration is currently disabled by the administrator. Sign in with an existing account to download.
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-3 text-xs">
              {mode === 'register' && (
                <div>
                  <label className="block text-slate-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
                  />
                </div>
              )}
              <div>
                <label className="block text-slate-400 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Password (min 8 chars)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
                />
              </div>

              {error && <p className="text-rose-400">{error}</p>}

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold disabled:opacity-50"
              >
                {busy ? 'Please wait...' : mode === 'register' ? 'Register & Download' : 'Sign In & Download'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
