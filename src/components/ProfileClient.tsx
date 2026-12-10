'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Fingerprint,
  KeyRound,
  PlusCircle,
  ShieldCheck,
  Trash2,
  UserCircle,
} from 'lucide-react';
import { createPasskeyCredential, supportsPasskeys } from '@/lib/webauthn-client';

interface PasskeyRow {
  id: number;
  device_name: string;
  created_at: string;
}

export function ProfileClient({
  initialUser,
}: {
  initialUser: { id: number; name: string; email: string; role: string };
}) {
  const [totpEnabled, setTotpEnabled] = useState(false);
  const [passkeys, setPasskeys] = useState<PasskeyRow[]>([]);
  const [passkeySupported, setPasskeySupported] = useState(false);

  // Password reset state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pwBusy, setPwBusy] = useState(false);

  // 2FA setup state
  const [qrSvg, setQrSvg] = useState('');
  const [secret, setSecret] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [twoFaMsg, setTwoFaMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [twoFaBusy, setTwoFaBusy] = useState(false);

  // Passkey state
  const [deviceName, setDeviceName] = useState('');
  const [pkMsg, setPkMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pkBusy, setPkBusy] = useState(false);

  const loadSecurity = async () => {
    const res = await fetch('/api/profile/security');
    if (res.ok) {
      const data = await res.json();
      setTotpEnabled(Boolean(data.totp_enabled));
      setPasskeys(data.passkeys || []);
    }
  };

  useEffect(() => {
    setPasskeySupported(supportsPasskeys());
    loadSecurity();
  }, []);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    if (newPassword !== confirmPassword) {
      setPwMsg({ ok: false, text: 'New password and confirmation do not match.' });
      return;
    }
    setPwBusy(true);
    try {
      const res = await fetch('/api/profile/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setPwMsg({ ok: true, text: 'Password updated successfully.' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setPwMsg({ ok: false, text: data.error || 'Failed to update password.' });
      }
    } finally {
      setPwBusy(false);
    }
  };

  const handleStart2FASetup = async () => {
    setTwoFaBusy(true);
    setTwoFaMsg(null);
    try {
      const res = await fetch('/api/profile/2fa/setup', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setQrSvg(data.qr_svg || '');
        setSecret(data.secret || '');
        setTotpEnabled(false);
      } else {
        setTwoFaMsg({ ok: false, text: data.error || 'Failed to generate 2FA QR.' });
      }
    } finally {
      setTwoFaBusy(false);
    }
  };

  const handleVerify2FASetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setTwoFaBusy(true);
    setTwoFaMsg(null);
    try {
      const res = await fetch('/api/profile/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: verifyCode }),
      });
      const data = await res.json();
      if (res.ok) {
        setTotpEnabled(true);
        setQrSvg('');
        setSecret('');
        setVerifyCode('');
        setTwoFaMsg({ ok: true, text: 'Authenticator 2FA is now active.' });
      } else {
        setTwoFaMsg({ ok: false, text: data.error || 'Invalid authenticator code.' });
      }
    } finally {
      setTwoFaBusy(false);
    }
  };

  const handleRegisterPasskey = async (e: React.FormEvent) => {
    e.preventDefault();
    setPkBusy(true);
    setPkMsg(null);
    try {
      const optRes = await fetch('/api/profile/passkeys/register-options', { method: 'POST' });
      const optData = await optRes.json();
      if (!optRes.ok) {
        setPkMsg({ ok: false, text: optData.error || 'Failed to start passkey registration.' });
        return;
      }

      const credential = await createPasskeyCredential(optData.options);
      const verRes = await fetch('/api/profile/passkeys/register-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challenge_id: optData.challenge_id,
          credential,
          device_name: deviceName.trim() || 'My Passkey',
        }),
      });
      const verData = await verRes.json();
      if (!verRes.ok) {
        setPkMsg({ ok: false, text: verData.error || 'Failed to verify passkey.' });
        return;
      }
      setDeviceName('');
      setPkMsg({ ok: true, text: `Passkey "${verData.device_name}" registered.` });
      await loadSecurity();
    } catch (err) {
      setPkMsg({
        ok: false,
        text: err instanceof Error ? err.message : 'Passkey registration cancelled or failed.',
      });
    } finally {
      setPkBusy(false);
    }
  };

  const handleDeletePasskey = async (id: number) => {
    if (!confirm('Remove this passkey?')) return;
    const res = await fetch(`/api/profile/passkeys/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await loadSecurity();
    }
  };

  return (
    <div className="space-y-8">
      {/* Account Overview */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3 text-xs">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <UserCircle className="w-5 h-5 text-indigo-400" />
          <span>Account Overview</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-1">
          <div>
            <span className="text-slate-400 block">Name</span>
            <strong className="text-white">{initialUser.name}</strong>
          </div>
          <div>
            <span className="text-slate-400 block">Email</span>
            <strong className="text-white">{initialUser.email}</strong>
          </div>
          <div>
            <span className="text-slate-400 block">Role</span>
            <strong className="text-indigo-300 uppercase">{initialUser.role}</strong>
          </div>
          <div>
            <span className="text-slate-400 block">Authenticator 2FA</span>
            <strong className={totpEnabled ? 'text-emerald-400' : 'text-amber-400'}>
              {totpEnabled ? 'Enabled' : 'Pending Setup'}
            </strong>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Password Reset / Change */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-indigo-400" />
            <span>Reset / Change Password</span>
          </h2>
          <form onSubmit={handlePasswordSubmit} className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Current Password</label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">New Password (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white"
              />
            </div>
            {pwMsg && (
              <p className={pwMsg.ok ? 'text-emerald-400' : 'text-rose-400'}>{pwMsg.text}</p>
            )}
            <button
              type="submit"
              disabled={pwBusy}
              className="px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold disabled:opacity-50"
            >
              {pwBusy ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </section>

        {/* Two-Factor Authentication */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Authenticator 2FA</span>
            </h2>
            {totpEnabled && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Active</span>
              </span>
            )}
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Use Google Authenticator, Microsoft Authenticator, Authy, or 1Password to protect your VidexPulse account.
          </p>

          {!qrSvg && (
            <button
              type="button"
              disabled={twoFaBusy}
              onClick={handleStart2FASetup}
              className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white disabled:opacity-50"
            >
              {twoFaBusy
                ? 'Generating QR...'
                : totpEnabled
                  ? 'Reconfigure Authenticator QR'
                  : 'Set Up Authenticator 2FA'}
            </button>
          )}

          {qrSvg && (
            <div className="space-y-4">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-center space-y-2">
                <div
                  className="inline-block bg-white p-2 rounded-lg"
                  dangerouslySetInnerHTML={{ __html: qrSvg }}
                />
                <div className="text-[11px] text-slate-400">
                  Manual Key: <code className="text-indigo-300 select-all break-all">{secret}</code>
                </div>
              </div>

              <form onSubmit={handleVerify2FASetup} className="flex gap-2 text-xs">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  placeholder="Enter 6-digit code"
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono"
                />
                <button
                  type="submit"
                  disabled={twoFaBusy}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold disabled:opacity-50"
                >
                  Verify &amp; Enable
                </button>
              </form>
            </div>
          )}

          {twoFaMsg && (
            <p className={`text-xs ${twoFaMsg.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
              {twoFaMsg.text}
            </p>
          )}
        </section>
      </div>

      {/* Passkeys */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Fingerprint className="w-5 h-5 text-indigo-400" />
              <span>Passkeys (Touch ID / Face ID / Security Keys)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Sign in or verify 2FA with a WebAuthn passkey on this device.
            </p>
          </div>
        </div>

        {passkeySupported ? (
          <form onSubmit={handleRegisterPasskey} className="flex flex-wrap gap-2 text-xs">
            <input
              type="text"
              maxLength={80}
              placeholder="Passkey label (e.g. MacBook Touch ID)"
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              className="flex-1 min-w-[220px] px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
            />
            <button
              type="submit"
              disabled={pkBusy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold disabled:opacity-50"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{pkBusy ? 'Waiting for Device...' : 'Add Passkey'}</span>
            </button>
          </form>
        ) : (
          <p className="text-xs text-amber-400">
            This browser does not support WebAuthn Passkeys.
          </p>
        )}

        {pkMsg && (
          <p className={`text-xs ${pkMsg.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
            {pkMsg.text}
          </p>
        )}

        <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl overflow-hidden text-xs">
          {passkeys.length === 0 ? (
            <div className="p-4 text-slate-500">No passkeys registered yet.</div>
          ) : (
            passkeys.map((pk) => (
              <div key={pk.id} className="px-4 py-3 flex items-center justify-between gap-3 bg-slate-950/60">
                <div>
                  <div className="font-semibold text-white">{pk.device_name}</div>
                  <div className="text-[11px] text-slate-500">Added: {pk.created_at}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeletePasskey(pk.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-rose-950/50 border border-rose-500/30 text-rose-300 hover:bg-rose-900/50"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Remove</span>
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
