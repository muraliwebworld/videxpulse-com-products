import React from 'react';
import Link from 'next/link';
import { buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'About Us',
  description:
    'Learn about VidexPulse — building AI-native server control panels, multi-channel push & PWA cloud infrastructure, developer SDKs, WordPress plugins, and privacy-first Android apps.',
  keywords: ['About VidexPulse', 'VidexPulse Software', 'VidexPulse Cloud'],
  path: '/about',
});

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <h1 className="text-3xl font-extrabold text-white">About VidexPulse</h1>
      <p className="text-sm text-slate-300 leading-relaxed">
        <strong>VidexPulse</strong> builds lightweight, developer-first infrastructure and mobile tools that eliminate operational friction. From our single-binary Go <strong>Web Hosting Control Panel with AI</strong> to <strong>VidexPulse Cloud</strong> (Push Notifications, PWA Builder, and Website-to-Mobile App conversion) and our privacy-first <strong>Expense Tracker</strong> Android app, every product is engineered for speed, reliability, and security.
      </p>
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-3 text-xs text-slate-300">
        <h2 className="text-base font-semibold text-white">Explore Our Ecosystem</h2>
        <ul className="list-disc list-inside space-y-1.5">
          <li><Link href="/products/control-panel" className="text-indigo-400 hover:underline">VidexPulse Web Hosting Control Panel with AI</Link></li>
          <li><Link href="/products/videxpulse-cloud" className="text-indigo-400 hover:underline">VidexPulse Cloud (videxpulse.cloud)</Link></li>
          <li><Link href="/products/expense-tracker" className="text-indigo-400 hover:underline">VidexPulse Expense Tracker (Android)</Link></li>
          <li><Link href="/products/plugins/videxpulse-push-pwa" className="text-indigo-400 hover:underline">WordPress Push &amp; PWA Plugins</Link></li>
        </ul>
      </div>
    </div>
  );
}
