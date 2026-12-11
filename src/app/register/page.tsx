'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { KeyRound, Shield, ShieldCheck } from 'lucide-react';
import { signInWithGoogleFirebase, type FirebaseWebConfig } from '@/lib/firebase-client';

export default function RegisterPage() {
  const [step, setStep] = useState<'form' | '2fa'>('form');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [registrationEnabled, setRegistrationEnabled] = useState<boolean | null>(null);
  const [firebaseConfig, setFirebaseConfig] = useState<FirebaseWebConfig | null>(null);

  // 2FA state for Google Sign-In
  const [pendingToken, setPendingToken] = useState('');
  const [totpEnrolled, setTotpEnrolled] = useState(false);
  const [setupQrSvg, setSetupQrSvg] = useState('');
  const [setupSecret, setSetupSecret] = useState('');
  const [totpCode, setTotpCode] = useState('');

  useEffect(() => {
    fetch('/api/auth/registration-status')
      .then((res) => (res.ok ? res.json() : { registration_enabled: true }))
      .then((data) => setRegistrationEnabled(Boolean(data.registration_enabled)))
      .catch(() => setRegistrationEnabled(true));

    fetch('/api/auth/firebase-config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.enabled && data.firebase) {
          setFirebaseConfig(data.firebase);
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed');
        return;
      }
      window.location.href = '/products/control-panel';
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleRegister = async () => {
    if (!firebaseConfig) return;
    setBusy(true);
    setError('');
    try {
      const profile = await signInWithGoogleFirebase(firebaseConfig);
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Google registration failed.');
        return;
      }
      if (data.requires_2fa) {
        setPendingToken(data.pending_token || '');
        setTotpEnrolled(Boolean(data.totp_enrolled));
        setSetupQrSvg(data.setup_qr_svg || '');
        setSetupSecret(data.setup_secret || '');
        setStep('2fa');
        return;
      }
      window.location.href = '/products/control-panel';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pending_token: pendingToken, code: totpCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '2FA verification failed.');
        return;
      }
      window.location.href = data.user?.role === 'admin' ? '/admin' : '/products/control-panel';
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
        {step === '2fa' ? (
          <>
            <div className="text-center space-y-1">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 mx-auto">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h1 className="text-xl font-bold text-white">
                {totpEnrolled ? 'Two-Factor Authentication' : 'Set Up Authenticator 2FA'}
              </h1>
              <p className="text-xs text-slate-400">
                {totpEnrolled
                  ? 'Enter the 6-digit code from your authenticator app.'
                  : 'Scan this QR code with Google Authenticator, Authy, or 1Password to finish.'}
              </p>
            </div>

            {!totpEnrolled && setupQrSvg && (
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 text-center">
                <div
                  className="inline-block bg-white p-2 rounded-lg"
                  dangerouslySetInnerHTML={{ __html: setupQrSvg }}
                />
                <div className="text-[11px] text-slate-400">
                  Manual Secret:{' '}
                  <code className="text-indigo-300 select-all break-all">{setupSecret}</code>
                </div>
              </div>
            )}

            <form onSubmit={handleVerify2FA} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">6-Digit Authenticator Code</label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  autoComplete="one-time-code"
                  placeholder="123456"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-center tracking-[0.35em] font-mono text-base"
                />
              </div>

              {error && <p className="text-rose-400">{error}</p>}

              <button
                type="submit"
                disabled={busy}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold disabled:opacity-50"
              >
                <KeyRound className="w-4 h-4" />
                <span>{busy ? 'Verifying...' : 'Verify & Continue'}</span>
              </button>
            </form>
          </>
        ) : (
          <>
            <div className="text-center space-y-1">
              <h1 className="text-xl font-bold text-white">Create VidexPulse Account</h1>
              <p className="text-xs text-slate-400">
                Join VidexPulse Community Forum, Support &amp; Account Portal
              </p>
            </div>

            {registrationEnabled === false ? (
              <div className="text-xs text-amber-300 bg-amber-950/60 border border-amber-500/40 rounded-lg px-3 py-3 text-center space-y-2">
                <p>Public registration is currently disabled by the administrator.</p>
                <p>
                  <Link href="/login" className="text-indigo-400 hover:underline font-medium">
                    Sign in instead →
                  </Link>
                </p>
              </div>
            ) : (
              <>
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Email</label>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Password (min 8 chars)</label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>

                  {error && <p className="text-rose-400">{error}</p>}

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold disabled:opacity-50"
                  >
                    <Shield className="w-4 h-4" />
                    <span>{busy ? 'Creating account...' : 'Create Account'}</span>
                  </button>
                </form>

                {firebaseConfig && (
                  <div className="space-y-2 pt-1">
                    <div className="relative flex items-center justify-center text-[11px] text-slate-500">
                      <span className="bg-slate-900 px-2 z-10">or</span>
                      <div className="absolute inset-x-0 border-t border-slate-800" />
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleGoogleRegister}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-white hover:bg-slate-100 text-xs font-semibold text-slate-900 disabled:opacity-50"
                    >
                      <span>Continue with Google (Gmail)</span>
                    </button>
                  </div>
                )}
              </>
            )}

            <p className="text-center text-xs text-slate-400">
              Already have an account?{' '}
              <Link href="/login" className="text-indigo-400 hover:underline">
                Sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
