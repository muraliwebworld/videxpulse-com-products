import React from 'react';
import Link from 'next/link';
import { Bell, ExternalLink, ShieldCheck, Smartphone } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'Demo Android App — VidexPulse Cloud FCM Push & Deep Linking Guide',
  description:
    'Open-source reference Android app demonstrating VidexPulse Cloud Push Notifications (FCM), Android 13+ permission prompts, foreground/background delivery, deep linking, and click analytics.',
  keywords: [
    'VidexPulse Demo Android App',
    'Android Push Notification Example',
    'FCM Deep Linking Android',
    'VidexPulse Android SDK Sample',
  ],
  path: '/products/demos/android',
});

export default function DemoAndroidPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-10">
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
          <Smartphone className="w-3.5 h-3.5" />
          <span>Reference Android App • VidexPulse Cloud</span>
        </span>
        <h1 className="text-3xl font-extrabold text-white">Demo Android App (Push &amp; PWA)</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Complete open-source Android reference application built with the{' '}
          <Link href="/products/sdks/android" className="text-indigo-400 hover:underline">VidexPulse Android SDK</Link>{' '}
          and Firebase Cloud Messaging (FCM), showcasing automatic permission prompts, foreground and closed-app push delivery, click tracking, and deep linking with{' '}
          <a href="https://videxpulse.cloud" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">
            VidexPulse Cloud
          </a>.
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
          <Link href="/products/sdks" className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200">
            All SDKs &amp; Demos
          </Link>
        </div>
      </div>

      {/* Setup */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">1. Project Setup &amp; Configuration</h2>
        <ol className="list-decimal pl-5 text-xs text-slate-300 space-y-2 leading-relaxed">
          <li>
            <strong>VidexPulse Dashboard:</strong> In <a href="https://videxpulse.cloud" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">videxpulse.cloud</a> → <strong>App Settings → Firebase (FCM / n8n)</strong>, enable Firebase Push and upload your Firebase Service Account JSON. Copy your App ID, API Key, and Secret Key from <strong>Quickstart &amp; API</strong>.
          </li>
          <li>
            <strong>Firebase Configuration:</strong> Create an Android app in Firebase Console with package name <code className="text-slate-200">com.videxpulse.demo</code> and place the downloaded <code className="text-slate-200">google-services.json</code> at <code className="text-slate-200">app/google-services.json</code>.
          </li>
          <li>
            <strong>Configure <code className="text-slate-200">local.properties</code>:</strong> Add your test credentials in the project root (for production APKs, use <code className="text-slate-200">VIDEXPULSE_TOKEN_ENDPOINT</code> instead of embedding <code className="text-slate-200">VIDEXPULSE_SECRET_KEY</code>):
          </li>
        </ol>
        <pre className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-emerald-300 overflow-x-auto">
{`VIDEXPULSE_BASE_URL=https://videxpulse.cloud
VIDEXPULSE_APP_ID=app_your_app_id
VIDEXPULSE_API_KEY=vpkey_your_api_key
VIDEXPULSE_SECRET_KEY=vpsec_your_secret_key`}
        </pre>
      </section>

      {/* Testing Flow */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Bell className="w-5 h-5 text-indigo-400" />
          <span>2. App Flow &amp; Notification Testing</span>
        </h2>
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>
            <strong>Automatic Launch &amp; Subscription:</strong> On startup, the app requests Android 13+ <code className="text-slate-200">POST_NOTIFICATIONS</code> permission, obtains the FCM registration token, registers the device with VidexPulse Cloud, and displays the active <strong>Device ID</strong>.
          </p>
          <p>
            <strong>Foreground Push Test:</strong> Keep the app open and tap <strong>Send Test Notification</strong> to dispatch and render an immediate notification with a sample title, body, and Click URL.
          </p>
          <p>
            <span className="inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /><strong>Background &amp; Deep-Link Test:</strong></span>{' '}
            Swipe the app closed and send a Broadcast or targeted push from{' '}
            <a href="https://videxpulse.cloud/compose" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">videxpulse.cloud/compose</a>. Tapping the system notification opens <code className="text-slate-200">MainActivity</code> via the <code className="text-slate-200">&lt;intent-filter&gt;</code> deep link and records the click in VidexPulse <strong>Message Analytics</strong>.
          </p>
        </div>
      </section>
    </div>
  );
}
