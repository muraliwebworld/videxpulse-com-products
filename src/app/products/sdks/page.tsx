import React from 'react';
import Link from 'next/link';
import { ArrowRight, Code2, ExternalLink, Smartphone } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'VidexPulse Cloud SDKs & Reference Demo Apps',
  description:
    'Explore official VidexPulse Cloud Push Notification SDKs for Web (JavaScript/Next.js), Android (Kotlin/FCM), and iOS (Swift/APNs), plus open-source Android and iOS reference demo apps.',
  keywords: [
    'VidexPulse SDKs',
    'Web Push SDK',
    'Android Push Notification SDK',
    'iOS APNs Push SDK',
    'Push Notification Demo Apps',
    'VidexPulse Cloud',
  ],
  path: '/products/sdks',
});

const SDKS = [
  {
    href: '/products/sdks/web',
    badge: 'JavaScript / Next.js',
    title: 'Web Push SDK',
    desc: 'Browser-first SDK for registering VAPID Web Push subscriptions, auto-configuring Service Workers (including Next.js App Router), and publishing notifications with short-lived tokens.',
    repo: 'https://github.com/muraliwebworld/videxpulse-push-notification-web-sdk',
  },
  {
    href: '/products/sdks/android',
    badge: 'Kotlin / Java • FCM',
    title: 'Android Push SDK',
    desc: 'Official Android SDK for Firebase Cloud Messaging (FCM HTTP v1) featuring multi-device user linking, topic subscriptions, Android 13+ permission handling, and automatic click analytics.',
    repo: 'https://github.com/muraliwebworld/videxpulse-push-notification-android-sdk',
  },
  {
    href: '/products/sdks/ios',
    badge: 'Swift • APNs & FCM',
    title: 'iOS Push SDK',
    desc: 'Official Swift SDK supporting both Direct APNs (without Firebase) and Firebase iOS Mode, available via Swift Package Manager and CocoaPods with built-in click tracking.',
    repo: 'https://github.com/muraliwebworld/videxpulse-push-notification-ios-sdk',
  },
];

const DEMOS = [
  {
    href: '/products/demos/android',
    badge: 'Reference Android App',
    title: 'Demo Android App',
    desc: 'Working Kotlin sample app demonstrating FCM token registration, foreground/background push delivery, deep linking, and click analytics with VidexPulse Cloud.',
    repo: 'https://github.com/muraliwebworld/videxpulse-demo-android-app-push-notification',
  },
  {
    href: '/products/demos/ios',
    badge: 'Reference iOS App',
    title: 'Demo iOS App',
    desc: 'Working Swift sample app demonstrating APNs and Firebase iOS push delivery, foreground banners, Universal Link deep linking, and click tracking.',
    repo: 'https://github.com/muraliwebworld/videxpulse-demo-ios-app-push-notification',
  },
];

export default function SDKsIndexPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-14">
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
          <Code2 className="w-3.5 h-3.5" />
          <span>Official Open-Source Libraries • VidexPulse Cloud</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          VidexPulse Cloud SDKs &amp; Reference Demo Apps
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-3xl leading-relaxed">
          Integrate multi-channel push notifications across Web browsers, Android, and iOS using our official open-source SDKs and starter applications powered by{' '}
          <a href="https://videxpulse.cloud" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">
            VidexPulse Cloud
          </a>.
        </p>
      </div>

      {/* SDKs Grid */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Code2 className="w-5 h-5 text-indigo-400" />
            <span>Client Push Notification SDKs</span>
          </h2>
          <Link href="/products/videxpulse-cloud" className="text-xs font-medium text-indigo-400 hover:text-indigo-300">
            VidexPulse Cloud Overview →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SDKS.map((sdk) => (
            <div
              key={sdk.href}
              className="bg-slate-900/70 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-6 flex flex-col justify-between space-y-5 transition"
            >
              <div className="space-y-3">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-800 text-indigo-300">
                  {sdk.badge}
                </span>
                <h3 className="text-lg font-semibold text-white">{sdk.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{sdk.desc}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                <Link href={sdk.href} className="inline-flex items-center gap-1 font-medium text-indigo-400 hover:text-indigo-300">
                  <span>View Docs</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <a
                  href={sdk.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-400 hover:text-white"
                >
                  <span>GitHub</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Reference Demo Apps Grid */}
      <section className="space-y-5">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-emerald-400" />
          <span>Reference Demo Mobile Apps</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {DEMOS.map((demo) => (
            <div
              key={demo.href}
              className="bg-slate-900/70 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-6 flex flex-col justify-between space-y-5 transition"
            >
              <div className="space-y-3">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-800 text-emerald-300">
                  {demo.badge}
                </span>
                <h3 className="text-lg font-semibold text-white">{demo.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{demo.desc}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                <Link href={demo.href} className="inline-flex items-center gap-1 font-medium text-emerald-400 hover:text-emerald-300">
                  <span>View Setup Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <a
                  href={demo.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-400 hover:text-white"
                >
                  <span>GitHub</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
