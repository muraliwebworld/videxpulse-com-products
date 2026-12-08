import React from 'react';
import Link from 'next/link';
import { ExternalLink, Smartphone } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'Demo Android App — VidexPulse Cloud Push & PWA',
  description:
    'Reference Android application demonstrating VidexPulse Cloud Push Notifications (FCM) and Website-to-Mobile App integration.',
  keywords: ['VidexPulse Demo Android App', 'Android Push Notification Example', 'PWA Android'],
  path: '/products/demos/android',
});

export default function DemoAndroidPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
          <Smartphone className="w-3.5 h-3.5" />
          <span>Reference Android App • VidexPulse Cloud</span>
        </span>
        <h1 className="text-3xl font-extrabold text-white">Demo Android App (Push &amp; PWA)</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Complete working Android reference app demonstrating <a href="https://videxpulse.cloud" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">VidexPulse Cloud</a> push notification registration, FCM payload handling, and PWA/WebView integration.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="https://github.com/muraliwebworld/videxpulse-demo-android-app-push-notification"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
          >
            <span>GitHub Demo Repository</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <Link href="/products/sdks/android" className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200">
            Android Push SDK →
          </Link>
        </div>
      </div>
    </div>
  );
}
