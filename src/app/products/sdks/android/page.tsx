import React from 'react';
import Link from 'next/link';
import { Code2, ExternalLink, ShieldCheck, Smartphone } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'VidexPulse Android Push Notification SDK — Kotlin & FCM Guide',
  description:
    'Official Kotlin/Android Push Notification SDK for VidexPulse Cloud using Firebase Cloud Messaging (FCM HTTP v1). Supports JitPack/Gradle install, multi-device linking, topics, and click analytics.',
  keywords: [
    'VidexPulse Android SDK',
    'Android FCM Push SDK',
    'Kotlin Push Notifications',
    'Firebase Cloud Messaging HTTP v1',
    'Android 13 POST_NOTIFICATIONS',
  ],
  path: '/products/sdks/android',
});

export default function AndroidSDKPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-10">
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
          <Code2 className="w-3.5 h-3.5" />
          <span>Android (Kotlin / Java • FCM HTTP v1) • VidexPulse Cloud</span>
        </span>
        <h1 className="text-3xl font-extrabold text-white">VidexPulse Android Push Notification SDK</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Integrate Firebase Cloud Messaging (FCM HTTP v1) device registration, multi-device user linking, Firebase topic subscriptions, and automatic click analytics with{' '}
          <a href="https://videxpulse.cloud" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">
            VidexPulse Cloud
          </a>.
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
          <Link href="/products/sdks" className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200">
            All SDKs
          </Link>
        </div>
      </div>

      {/* Prerequisites */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-bold text-white">1. Prerequisites</h2>
        <ul className="list-disc pl-5 text-xs text-slate-300 space-y-2 leading-relaxed">
          <li>
            <strong>Videxpulse App &amp; Firebase Service Account:</strong> Create an app at{' '}
            <a href="https://videxpulse.cloud/register" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">videxpulse.cloud/register</a>, open <strong>App Settings → Firebase (FCM / n8n)</strong>, enable Firebase Push, and upload your Firebase Service Account JSON.
          </li>
          <li>
            <strong>Android Project Configuration:</strong> Download <code className="text-slate-200">google-services.json</code> from Firebase Console into <code className="text-slate-200">app/google-services.json</code> and apply the <code className="text-slate-200">com.google.gms.google-services</code> plugin.
          </li>
          <li>
            <strong>Backend Token Endpoint:</strong> Never embed your Videxpulse Secret Key (<code className="text-slate-200">vpsec_...</code>) inside the Android APK. Mint short-lived tokens server-side via <code className="text-slate-200">POST https://videxpulse.cloud/api/apps/:appId/sdk-token</code>.
          </li>
        </ul>
      </section>

      {/* Gradle / JitPack */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">2. Gradle / JitPack Installation</h2>
        <p className="text-xs text-slate-400">Add JitPack to your root <code className="text-slate-200">settings.gradle.kts</code> and include the SDK dependency in <code className="text-slate-200">app/build.gradle.kts</code>:</p>
        <pre className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-indigo-300 overflow-x-auto">
{`// settings.gradle.kts
dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
        maven { url = uri("https://jitpack.io") }
    }
}

// app/build.gradle.kts
dependencies {
    implementation("com.github.muraliwebworld:videxpulse-push-notification-android-sdk:1.0.0")
}`}
        </pre>
      </section>

      {/* Quick Start */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">3. Quick Start (Kotlin)</h2>
        <p className="text-xs text-slate-400 leading-relaxed">
          Initialize <code className="text-emerald-300">VidexpulseClient</code> in your <code className="text-slate-200">Application</code> or <code className="text-slate-200">MainActivity</code>. On Android 13 (API 33+), request <code className="text-slate-200">Manifest.permission.POST_NOTIFICATIONS</code> before calling <code className="text-slate-200">registerDevice</code>.
        </p>
        <pre className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-emerald-300 overflow-x-auto">
{`import com.videxpulse.sdk.VidexpulseClient
import com.videxpulse.sdk.VidexpulseConfig

VidexpulseClient.init(
    context = applicationContext,
    config = VidexpulseConfig(
        baseUrl = "https://videxpulse.cloud",
        appId = "app_your_app_id",
        publishTokenProvider = {
            yourApi.fetchVidexpulseAndroidPublishToken()
        }
    )
)

VidexpulseClient.registerDevice(deviceUserId = currentUser.id) { result ->
    result.onSuccess { device ->
        Log.d("Videxpulse", "Registered device: \${device.id}")
    }.onFailure { err ->
        Log.e("Videxpulse", "Registration failed", err)
    }
}`}
        </pre>
      </section>

      {/* Features & API Reference */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-emerald-400" />
          <span>4. Features &amp; API Reference</span>
        </h2>
        <ul className="list-disc pl-5 text-xs text-slate-300 space-y-2 leading-relaxed">
          <li><strong>Multi-Device User Linking:</strong> Call <code className="text-slate-200">VidexpulseClient.setUserId(&quot;user_12345&quot;)</code> to group Android, iOS, and Web devices under one user profile.</li>
          <li><strong>Firebase Topic Subscriptions:</strong> Use <code className="text-slate-200">VidexpulseClient.subscribeTopic(&quot;breaking-news&quot;)</code> and <code className="text-slate-200">unsubscribeTopic(...)</code>.</li>
          <li><strong>Device Unregistration:</strong> Call <code className="text-slate-200">VidexpulseClient.unregisterDevice()</code> on logout.</li>
          <li>
            <span className="inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /><strong>Automatic Click Analytics:</strong></span>{' '}
            <code className="text-slate-200">VidexpulseMessagingService</code> and <code className="text-slate-200">VidexpulseClickReceiver</code> render notifications with images/click URLs, report clicks to <code className="text-slate-200">POST /api/sdk/events/click</code>, and launch deep links automatically.
          </li>
        </ul>
      </section>
    </div>
  );
}
