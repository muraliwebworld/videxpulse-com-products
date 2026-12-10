'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Fingerprint, KeyRound, LogIn, ShieldCheck } from 'lucide-react';
import { getPasskeyAssertion, supportsPasskeys } from '@/lib/webauthn-client';

export default function LoginPage() {
  const [step, setStep] = useState<'credentials' | '2fa'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pendingToken, setPendingToken] = useState('');
  const [totpEnrolled, setTotpEnrolled] = useState(true);
  const [hasPasskey, setHasPasskey] = useState(false);
  const [setupQrSvg, setSetupQrSvg] = useState('');
  const [setupSecret, setSetupSecret] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [passkeySupported, setPasskeySupported] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setPasskeySupported(supportsPasskeys());
  }, []);

  const redirectAfterLogin = (role: string) => {
    window.location.href = role === 'admin' ? '/admin' : '/products/control-panel';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed');
        return;
      }
      if (data.requires_2fa) {
        setPendingToken(data.pending_token || '');
        setTotpEnrolled(Boolean(data.totp_enrolled));
        setHasPasskey(Boolean(data.has_passkey));
        setSetupQrSvg(data.setup_qr_svg || '');
        setSetupSecret(data.setup_secret || '');
        setStep('2fa');
        return;
      }
      redirectAfterLogin(data.user?.role || 'user');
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
        setError(data.error || '2FA verification failed');
        return;
      }
      redirectAfterLogin(data.user?.role || 'user');
    } finally {
      setBusy(false);
    }
  };

  const handlePasskeyLogin = async (usePending = false) => {
    setBusy(true);
    setError('');
    try {
      const optRes = await fetch('/api/auth/passkey/login-options', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          usePending ? { pending_token: pendingToken } : { email: email.trim() || undefined }
        ),
      });
      const optData = await optRes.json();
      if (!optRes.ok) {
        setError(optData.error || 'Failed to start passkey sign-in.');
        return;
      }

      const credential = await getPasskeyAssertion(optData.options);
      const verRes = await fetch('/api/auth/passkey/login-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challenge_id: optData.challenge_id,
          credential,
        }),
      });
      const verData = await verRes.json();
      if (!verRes.ok) {
        setError(verData.error || 'Passkey verification failed.');
        return;
      }
      redirectAfterLogin(verData.user?.role || 'user');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Passkey sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
        {step === 'credentials' ? (
          <>
            <div className="text-center space-y-1">
              <h1 className="text-xl font-bold text-white">Sign In to VidexPulse</h1>
              <p className="text-xs text-slate-400">
                Protected by 2FA Authenticator &amp; Passkeys
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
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
                <label className="block text-slate-400 mb-1">Password</label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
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
                <LogIn className="w-4 h-4" />
                <span>{busy ? 'Verifying...' : 'Sign In'}</span>
              </button>
            </form>

            {passkeySupported && (
              <div className="space-y-2 pt-1">
                <div className="relative flex items-center justify-center text-[11px] text-slate-500">
                  <span className="bg-slate-900 px-2 z-10">or</span>
                  <div className="absolute inset-x-0 border-t border-slate-800" />
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handlePasskeyLogin(false)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white disabled:opacity-50"
                >
                  <Fingerprint className="w-4 h-4 text-indigo-400" />
                  <span>Sign In with Passkey</span>
                </button>
              </div>
            )}

            <p className="text-center text-xs text-slate-400">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="text-indigo-400 hover:underline">
                Register free
              </Link>
            </p>
          </>
        ) : (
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
                  : 'Scan this QR code with Google Authenticator, Authy, or 1Password to finish signing in.'}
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

            {hasPasskey && passkeySupported && (
              <button
                type="button"
                disabled={busy}
                onClick={() => handlePasskeyLogin(true)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white disabled:opacity-50"
              >
                <Fingerprint className="w-4 h-4 text-indigo-400" />
                <span>Verify with Passkey Instead</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setStep('credentials');
                setError('');
                setTotpCode('');
              }}
              className="w-full text-center text-xs text-slate-400 hover:text-white"
            >
              ← Back to Sign In
            </button>
          </>
        )}
      </div>
    </div>
  );
}
