import React from 'react';
import Link from 'next/link';
import { Bell, ExternalLink, ShieldCheck, Smartphone } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'Demo iOS App — VidexPulse Cloud APNs Push & Universal Links Guide',
  description:
    'Open-source Swift reference iOS app demonstrating VidexPulse Cloud Direct APNs and Firebase iOS Push Notifications, foreground banners, Universal Link deep linking, and click tracking.',
  keywords: [
    'VidexPulse Demo iOS App',
    'iOS Push Notification Example',
    'APNs Swift Demo',
    'iOS Universal Links Push',
    'VidexPulse iOS SDK Sample',
  ],
  path: '/products/demos/ios',
});

export default function DemoIOSPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-10">
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-medium">
          <Smartphone className="w-3.5 h-3.5" />
          <span>Reference iOS App • VidexPulse Cloud</span>
        </span>
        <h1 className="text-3xl font-extrabold text-white">Demo iOS App (Push &amp; PWA)</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Complete open-source Swift reference application built with the{' '}
          <Link href="/products/sdks/ios" className="text-indigo-400 hover:underline">VidexPulse iOS SDK</Link>, demonstrating APNs and Firebase iOS push delivery, foreground banners, background notifications, click analytics, and Universal Link deep linking with{' '}
          <a href="https://videxpulse.cloud" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">
            VidexPulse Cloud
          </a>.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="https://github.com/muraliwebworld/videxpulse-demo-ios-app-push-notification"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
          >
            <span>GitHub Demo Repository</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <Link href="/products/sdks/ios" className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200">
            iOS Push SDK →
          </Link>
          <Link href="/products/sdks" className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200">
            All SDKs &amp; Demos
          </Link>
        </div>
      </div>

      {/* Setup */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">1. Xcode &amp; VidexPulse Setup</h2>
        <ol className="list-decimal pl-5 text-xs text-slate-300 space-y-2 leading-relaxed">
          <li>
            <strong>VidexPulse Dashboard:</strong> Configure either <strong>Direct APNs</strong> (recommended for quick testing: enter Team ID, Key ID, Bundle ID, and <code className="text-slate-200">.p8</code> key under <strong>iOS Notifications</strong>) or <strong>Firebase iOS</strong>. Copy your App ID, API Key, and Secret Key from <strong>Quickstart &amp; API</strong>.
          </li>
          <li>
            <strong>Create <code className="text-slate-200">Config.xcconfig</code>:</strong> Copy <code className="text-slate-200">Config.example.xcconfig</code> to <code className="text-slate-200">Config.xcconfig</code> and fill in <code className="text-slate-200">VIDEXPULSE_APP_ID</code>, <code className="text-slate-200">VIDEXPULSE_API_KEY</code>, and <code className="text-slate-200">VIDEXPULSE_SECRET_KEY</code> (or <code className="text-slate-200">VIDEXPULSE_TOKEN_ENDPOINT</code> for production).
          </li>
          <li>
            <strong>Xcode Capabilities:</strong> Open <code className="text-slate-200">VidexpulseDemo.xcodeproj</code>, select your Apple Developer Team and unique Bundle Identifier, and enable <strong>Push Notifications</strong>, <strong>Background Modes → Remote notifications</strong>, and <strong>Associated Domains</strong> (<code className="text-slate-200">applinks:www.videxpulse.cloud</code>). Run on a <strong>physical iPhone</strong> (iOS Simulator does not issue APNs device tokens).
          </li>
        </ol>
      </section>

      {/* Testing Flow */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Bell className="w-5 h-5 text-sky-400" />
          <span>2. App Flow &amp; Notification Testing</span>
        </h2>
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>
            <strong>Automatic Launch &amp; Subscription:</strong> On launch, the app prompts for <code className="text-slate-200">UNUserNotificationCenter</code> permission, calls <code className="text-slate-200">registerForRemoteNotifications()</code>, registers the APNs token with VidexPulse Cloud, and displays the active <strong>Device ID</strong>.
          </p>
          <p>
            <strong>Foreground Banner Test:</strong> Keep the app open and tap <strong>Send Test Notification</strong>. <code className="text-slate-200">willPresent</code> displays the notification banner at the top of the screen.
          </p>
          <p>
            <span className="inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /><strong>Background &amp; Click Analytics:</strong></span>{' '}
            Close the app on your iPhone and send a push from{' '}
            <a href="https://videxpulse.cloud/compose" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">videxpulse.cloud/compose</a>. Tapping the notification opens the app via Universal Links and records the click event in VidexPulse <strong>Message Analytics</strong>.
          </p>
        </div>
      </section>
    </div>
  );
}
