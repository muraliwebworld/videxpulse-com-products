import React from 'react';
import Link from 'next/link';
import { Code2, ExternalLink } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'VidexPulse iOS Push SDK',
  description:
    'Official Swift iOS Push Notification SDK for VidexPulse Cloud supporting Apple Push Notification service (APNs).',
  keywords: ['VidexPulse iOS SDK', 'Swift APNs SDK', 'iOS Push Notifications'],
  path: '/products/sdks/ios',
});

export default function IOSSDKPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-medium">
          <Code2 className="w-3.5 h-3.5" />
          <span>iOS (Swift / APNs) • VidexPulse Cloud</span>
        </span>
        <h1 className="text-3xl font-extrabold text-white">VidexPulse iOS Push SDK</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Swift SDK for registering APNs device tokens, handling foreground/background notifications, and connecting iOS apps to <a href="https://videxpulse.cloud" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">VidexPulse Cloud</a>.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="https://github.com/muraliwebworld/videxpulse-push-notification-ios-sdk"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
          >
            <span>GitHub Repository</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <Link href="/products/demos/ios" className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200">
            See Demo iOS App →
          </Link>
        </div>
      </div>
    </div>
  );
}
