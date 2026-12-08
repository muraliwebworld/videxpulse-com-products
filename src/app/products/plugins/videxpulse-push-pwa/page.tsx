import React from 'react';
import Link from 'next/link';
import { ExternalLink, Puzzle, ShieldCheck } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'VidexPulse Push & PWA — WordPress Plugin',
  description:
    'Connect WordPress 6.2+ to VidexPulse Cloud for VAPID/FCM Web Push notifications, automatic new-post push alerts, root-scoped Service Worker, and Progressive Web App (PWA) manifest sync.',
  keywords: [
    'VidexPulse Push PWA',
    'WordPress Push Notifications Plugin',
    'WordPress PWA Plugin',
    'VAPID Web Push WordPress',
  ],
  path: '/products/plugins/videxpulse-push-pwa',
});

export default function VidexPulsePushPWAPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-10">
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-medium">
          <Puzzle className="w-3.5 h-3.5" />
          <span>WordPress 6.2+ • PHP 8.1+ • GPL v2+</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">VidexPulse Push &amp; PWA (WordPress Plugin)</h1>
        <p className="text-base text-slate-400 leading-relaxed">
          Connect your WordPress site directly to <a href="https://videxpulse.cloud" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">VidexPulse Cloud</a> for Web Push Notifications, automatic new-post alerts, custom opt-in bells, and full Progressive Web App (PWA) support.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="https://videxpulse.cloud"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
          >
            <span>Get API Keys on VidexPulse Cloud</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <Link
            href="/products/videxpulse-cloud"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200"
          >
            <span>View VidexPulse Cloud Overview</span>
          </Link>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-xs text-slate-300">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span>Plugin Capabilities</span>
        </h2>
        <ul className="list-disc list-inside space-y-2">
          <li><strong>Web Push Notifications (VAPID &amp; FCM)</strong>: Bundles the VidexPulse Web SDK with customizable opt-in bell and slide prompt.</li>
          <li><strong>Automatic New-Post Push Alerts</strong>: Dispatches a broadcast push notification (title, excerpt, featured image, permalink) when a post publishes.</li>
          <li><strong>Root-Scoped Service Worker</strong>: Serves <code className="text-indigo-300">/videxpulse-push-sw.js</code> at site root with <code className="text-indigo-300">Service-Worker-Allowed: /</code> automatically.</li>
          <li><strong>Progressive Web App (PWA) Sync</strong>: Syncs your Web App Manifest, icons, theme colors, offline caching rules, and install banner.</li>
          <li><strong>Short-Lived Token Security</strong>: Your Secret Key never leaves the WordPress server; visitors receive short-lived tokens via <code className="text-indigo-300">/wp-json/videxpulse/v1/token</code>.</li>
        </ul>
      </div>
    </div>
  );
}
