import React from 'react';
import Link from 'next/link';
import { Code2, ExternalLink, ShieldCheck, Smartphone } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'VidexPulse iOS Push Notification SDK — Swift, APNs & Firebase Guide',
  description:
    'Official Swift iOS Push Notification SDK for VidexPulse Cloud supporting both Direct APNs (.p8) and Firebase iOS Mode. Install via Swift Package Manager or CocoaPods.',
  keywords: [
    'VidexPulse iOS SDK',
    'Swift APNs SDK',
    'iOS Push Notifications',
    'Direct APNs Swift',
    'Swift Package Manager Push SDK',
  ],
  path: '/products/sdks/ios',
});

export default function IOSSDKPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-10">
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-medium">
          <Code2 className="w-3.5 h-3.5" />
          <span>iOS (Swift • Direct APNs &amp; Firebase) • VidexPulse Cloud</span>
        </span>
        <h1 className="text-3xl font-extrabold text-white">VidexPulse iOS Push Notification SDK</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Official Swift SDK for{' '}
          <a href="https://videxpulse.cloud" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">
            VidexPulse Cloud
          </a>{' '}
          supporting both <strong>Direct APNs Mode</strong> (using your Apple <code className="text-slate-200">.p8</code> key without Firebase) and <strong>Firebase iOS Mode</strong> (<code className="text-slate-200">GoogleService-Info.plist</code>).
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
          <Link href="/products/sdks" className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200">
            All SDKs
          </Link>
        </div>
      </div>

      {/* Prerequisites & Delivery Modes */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-bold text-white">1. Prerequisites &amp; Delivery Modes</h2>
        <ul className="list-disc pl-5 text-xs text-slate-300 space-y-2 leading-relaxed">
          <li>
            <strong>Direct APNs (Without Firebase):</strong> In Videxpulse <strong>App Settings → iOS Notifications (APNs)</strong>, enable Direct APNs and enter your Apple <strong>Team ID</strong>, <strong>Key ID</strong>, <strong>Bundle ID</strong>, and <strong><code className="text-slate-200">.p8</code> Private Key</strong>.
          </li>
          <li>
            <strong>Firebase iOS Mode:</strong> Enable <strong>Firebase Push</strong>, upload your Firebase Service Account JSON, and configure your APNs <code className="text-slate-200">.p8</code> key inside Firebase Console.
          </li>
          <li>
            <strong>Xcode Capabilities:</strong> Enable <strong>Push Notifications</strong> and <strong>Background Modes → Remote notifications</strong> under Signing &amp; Capabilities.
          </li>
          <li>
            <strong>Backend Token Endpoint:</strong> Mint short-lived tokens server-side via <code className="text-slate-200">POST https://videxpulse.cloud/api/apps/:appId/sdk-token</code> with <code className="text-slate-200">{`{ platform: "ios" }`}</code>—never ship <code className="text-slate-200">vpsec_...</code> in your iOS binary.
          </li>
        </ul>
      </section>

      {/* Installation */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">2. Installation (SPM or CocoaPods)</h2>
        <pre className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-sky-300 overflow-x-auto">
{`// Swift Package Manager (Xcode: File → Add Package Dependencies…)
https://github.com/muraliwebworld/videxpulse-push-notification-ios-sdk.git

// CocoaPods (Podfile)
pod 'VidexpulseSDK', :git => 'https://github.com/muraliwebworld/videxpulse-push-notification-ios-sdk.git', :tag => '1.0.0'`}
        </pre>
      </section>

      {/* AppDelegate Setup */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">3. Configure in AppDelegate (Swift)</h2>
        <pre className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-emerald-300 overflow-x-auto">
{`import UIKit
import UserNotifications
import VidexpulseSDK

@main
class AppDelegate: UIResponder, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
    ) -> Bool {
        VidexpulseClient.shared.configure(
            VidexpulseConfig(
                baseUrl: "https://videxpulse.cloud",
                appId: "app_your_app_id",
                mode: .apns, // or .fcm for Firebase iOS
                publishTokenProvider: {
                    return try await YourBackend.fetchVidexpulseIosToken()
                }
            )
        )
        UNUserNotificationCenter.current().delegate = self
        VidexpulseClient.shared.requestPermissionAndRegister()
        return true
    }

    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        VidexpulseClient.shared.registerApnsDeviceToken(deviceToken, deviceUserId: "user_12345")
    }

    func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        didReceive response: UNNotificationResponse,
        withCompletionHandler completionHandler: @escaping () -> Void
    ) {
        VidexpulseClient.shared.handleNotificationResponse(response)
        completionHandler()
    }
}`}
        </pre>
      </section>

      {/* API Reference */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-sky-400" />
          <span>4. Features &amp; API Reference</span>
        </h2>
        <ul className="list-disc pl-5 text-xs text-slate-300 space-y-2 leading-relaxed">
          <li><strong>Multi-Device User Linking:</strong> <code className="text-slate-200">VidexpulseClient.shared.setUserId(&quot;user_12345&quot;)</code></li>
          <li><strong>Unregister Device:</strong> <code className="text-slate-200">VidexpulseClient.shared.unregisterDevice()</code></li>
          <li>
            <span className="inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /><strong>Automatic Click Tracking:</strong></span>{' '}
            <code className="text-slate-200">handleNotificationResponse(response)</code> extracts notification metadata from <code className="text-slate-200">userInfo</code>, sends <code className="text-slate-200">POST /api/sdk/events/click</code>, and opens <code className="text-slate-200">clickUrl</code> or your custom handler.
          </li>
        </ul>
      </section>
    </div>
  );
}
