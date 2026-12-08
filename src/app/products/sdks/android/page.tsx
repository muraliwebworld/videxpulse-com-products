import React from 'react';
import Link from 'next/link';
import { Code2, ExternalLink } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'VidexPulse Android Push SDK',
  description:
    'Official Android Push Notification SDK for VidexPulse Cloud with Firebase Cloud Messaging (FCM) token registration and notification tracking.',
  keywords: ['VidexPulse Android SDK', 'Android FCM Push SDK', 'Kotlin Push Notifications'],
  path: '/products/sdks/android',
});

export default function AndroidSDKPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
          <Code2 className="w-3.5 h-3.5" />
          <span>Android (Kotlin / Java) • VidexPulse Cloud</span>
        </span>
        <h1 className="text-3xl font-extrabold text-white">VidexPulse Android Push SDK</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Integrate Firebase Cloud Messaging (FCM) device registration, topic subscriptions, and push delivery analytics with <a href="https://videxpulse.cloud" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">VidexPulse Cloud</a>.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="https://github.com/muraliwebworld/videxpulse-push-notification-android-sdk"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
          >
            <span>GitHub Repository</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <Link href="/products/demos/android" className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200">
            See Demo Android App →
          </Link>
        </div>
      </div>
    </div>
  );
}
