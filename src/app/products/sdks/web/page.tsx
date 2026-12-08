import React from 'react';
import Link from 'next/link';
import { Code2, ExternalLink } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'VidexPulse Web Push SDK',
  description:
    'Official JavaScript/TypeScript Web Push SDK for VidexPulse Cloud supporting VAPID, Service Workers, opt-in bells, and PWA install prompts.',
  keywords: ['VidexPulse Web SDK', 'Web Push JavaScript SDK', 'VAPID Service Worker SDK'],
  path: '/products/sdks/web',
});

export default function WebSDKPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
          <Code2 className="w-3.5 h-3.5" />
          <span>Browser JavaScript SDK • VidexPulse Cloud</span>
        </span>
        <h1 className="text-3xl font-extrabold text-white">VidexPulse Web Push SDK</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Lightweight browser SDK for registering Web Push subscriptions, displaying customizable opt-in bells/prompts, and integrating with <a href="https://videxpulse.cloud" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">VidexPulse Cloud</a>.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="https://github.com/muraliwebworld/videxpulse-push-notification-web-sdk"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
          >
            <span>GitHub Repository</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <Link href="/products/videxpulse-cloud" className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200">
            VidexPulse Cloud Overview
          </Link>
        </div>
      </div>
    </div>
  );
}
