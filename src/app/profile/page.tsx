import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { buildMetadata } from '@/lib/seo';
import { ProfileClient } from '@/components/ProfileClient';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'My Profile & Security — VidexPulse',
  description:
    'Manage your VidexPulse account password, Authenticator 2FA QR setup, and WebAuthn Passkeys.',
  keywords: ['VidexPulse Profile', '2FA Authenticator', 'Passkey Login', 'Reset Password'],
  path: '/profile',
});

export default async function ProfilePage() {
  const rawUser = await getCurrentUser();
  if (!rawUser) {
    redirect('/login');
  }

  const user = {
    id: Number(rawUser.id),
    name: String(rawUser.name),
    email: String(rawUser.email),
    role: (rawUser.role === 'admin' ? 'admin' : 'user') as 'admin' | 'user',
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-white">My Profile &amp; Account Security</h1>
        <p className="text-sm text-slate-400">
          Update your password, configure Authenticator 2FA, and manage your Passkeys.
        </p>
      </div>

      <ProfileClient initialUser={user} />
    </div>
  );
}
