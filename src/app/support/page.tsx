import React from 'react';
import { LifeBuoy } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { isRegistrationEnabled } from '@/lib/db';
import { buildMetadata } from '@/lib/seo';
import { SupportPortalClient } from '@/components/SupportPortalClient';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'Support Center — VidexPulse',
  description:
    'Contact VidexPulse Support for AI Web Hosting Control Panel, VidexPulse Cloud Push & PWA, Android/iOS SDKs, WordPress plugins, and Expense Tracker.',
  keywords: [
    'VidexPulse Support',
    'AI Web Hosting Control Panel Support',
    'VidexPulse Cloud Helpdesk',
    'Submit Support Ticket',
  ],
  path: '/support',
});

export default async function SupportPage() {
  const rawUser = await getCurrentUser();
  const user = rawUser
    ? {
        id: Number(rawUser.id),
        name: String(rawUser.name),
        email: String(rawUser.email),
        role: (rawUser.role === 'admin' ? 'admin' : 'user') as 'admin' | 'user',
      }
    : null;
  const registrationEnabled = isRegistrationEnabled();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
          <LifeBuoy className="w-3.5 h-3.5" />
          <span>Customer Support Helpdesk</span>
        </span>
        <h1 className="text-3xl font-extrabold text-white">VidexPulse Support Center</h1>
        <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
          Need help installing the AI Web Hosting Control Panel, configuring VidexPulse Cloud Push &amp; PWA, or integrating our SDKs? Open a support ticket below and track responses from our engineering team.
        </p>
      </div>

      <SupportPortalClient initialUser={user} registrationEnabled={registrationEnabled} />
    </div>
  );
}
