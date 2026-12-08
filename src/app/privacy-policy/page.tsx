import React from 'react';
import { buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'Privacy Policy',
  description: 'VidexPulse Privacy Policy governing website usage, customer accounts, and software build downloads.',
  keywords: ['VidexPulse Privacy Policy', 'Data Protection'],
  path: '/privacy-policy',
});

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-6 text-xs text-slate-300 leading-relaxed">
      <h1 className="text-3xl font-extrabold text-white">Privacy Policy</h1>
      <p className="text-slate-400">Last updated: December 8, 2026</p>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-white">1. Information We Collect</h2>
        <p>
          When you register on VidexPulse.com to download software builds, we collect your name, email address, and a securely hashed password. We also log download timestamps and IP addresses for security and abuse prevention.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-white">2. How We Use Information</h2>
        <p>
          Your account information is used strictly to authenticate your access to software downloads and provide product updates. We never sell or rent your personal information to third parties.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-white">3. Cookies &amp; Sessions</h2>
        <p>
          We use essential HTTP-only session cookies solely to keep you signed in across pages and authorize build downloads.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-white">4. Privacy-First Products</h2>
        <p>
          Products like the VidexPulse Control Panel and VidexPulse Expense Tracker are engineered for local-first execution on your own servers and devices.
        </p>
      </section>
    </div>
  );
}
