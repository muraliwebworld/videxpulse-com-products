import React from 'react';
import { buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'Terms and Conditions',
  description: 'VidexPulse Terms and Conditions governing website access, Control Panel downloads, SDKs, and services.',
  keywords: ['VidexPulse Terms and Conditions', 'Software License Terms'],
  path: '/terms-and-conditions',
});

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-6 text-xs text-slate-300 leading-relaxed">
      <h1 className="text-3xl font-extrabold text-white">Terms &amp; Conditions</h1>
      <p className="text-slate-400">Last updated: December 8, 2026</p>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-white">1. Acceptance of Terms</h2>
        <p>
          By accessing VidexPulse.com or downloading VidexPulse software builds, SDKs, and plugins, you agree to be bound by these Terms and Conditions.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-white">2. Software &amp; SDK Usage</h2>
        <p>
          Open-source SDKs, demo applications, and WordPress plugins are governed by their respective repository licenses (such as MIT or GPL v2+). Control Panel builds downloaded through your registered account may not be redistributed as a competing hosted service without permission.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-white">3. Disclaimer of Warranties</h2>
        <p>
          All software is provided &ldquo;as is&rdquo; without warranty of any kind. You are responsible for maintaining backups and securing your own servers and API credentials.
        </p>
      </section>
    </div>
  );
}
