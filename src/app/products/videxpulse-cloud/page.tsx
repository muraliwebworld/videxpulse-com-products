import React from 'react';
import Link from 'next/link';
import { Bell, ExternalLink, Layers, Smartphone } from 'lucide-react';
import { buildMetadata, SITE_URL } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'VidexPulse Cloud — Push Notifications, PWA Builder & App Converter',
  description:
    'VidexPulse Cloud is a 3-in-1 platform for multi-channel Push Notifications (Web Push, Firebase FCM, Android, iOS APNs), PWA Builder & Manifest Generator, and Website-to-Mobile App conversion.',
  keywords: [
    'VidexPulse Cloud',
    'Web Push Notifications',
    'Firebase FCM',
    'iOS APNs',
    'PWA Builder',
    'Website to Mobile App',
  ],
  path: '/products/videxpulse-cloud',
});

export default function VidexPulseCloudPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'VidexPulse Cloud',
    applicationCategory: 'BusinessApplication',
    url: 'https://videxpulse.cloud',
    sameAs: `${SITE_URL}/products/videxpulse-cloud`,
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="space-y-5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium">
          <Bell className="w-3.5 h-3.5" />
          <span>3-in-1 SaaS Platform • Web Push, PWA &amp; Mobile Apps</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">VidexPulse Cloud</h1>
        <p className="text-base text-slate-400 leading-relaxed">
          VidexPulse Cloud is a 3-in-1 platform for multi-channel Push Notifications (Web Push VAPID, Firebase FCM, Android, iOS APNs), PWA Builder &amp; Manifest Generator, and Website-to-Mobile App conversion.
        </p>
        <a
          href="https://videxpulse.cloud"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold text-white transition"
        >
          <span>Launch VidexPulse Cloud</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            icon: <Bell className="w-5 h-5 text-amber-400" />,
            title: 'Multi-Channel Push Notifications',
            desc: 'Unified delivery across Web Push (VAPID), Android (Firebase FCM), and iOS (APNs) with rich media, scheduling, and analytics.',
          },
          {
            icon: <Layers className="w-5 h-5 text-indigo-400" />,
            title: 'PWA Builder & Manifest Generator',
            desc: 'Configure Web App Manifests, icons, theme colors, offline caching rules, and custom install banners in minutes.',
          },
          {
            icon: <Smartphone className="w-5 h-5 text-emerald-400" />,
            title: 'Website-to-Mobile App Conversion',
            desc: 'Turn your web property into native Android and iOS mobile apps pre-wired with VidexPulse push notifications.',
          },
        ].map((item, idx) => (
          <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
            {item.icon}
            <h2 className="text-base font-semibold text-white">{item.title}</h2>
            <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">Connected SDKs, Demo Apps &amp; WordPress Plugin</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <Link href="/products/sdks/web" className="p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500/40 text-indigo-300 font-medium">Web Push SDK →</Link>
          <Link href="/products/sdks/android" className="p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500/40 text-indigo-300 font-medium">Android Push SDK →</Link>
          <Link href="/products/sdks/ios" className="p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500/40 text-indigo-300 font-medium">iOS Push SDK →</Link>
          <Link href="/products/demos/android" className="p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500/40 text-indigo-300 font-medium">Demo Android App →</Link>
          <Link href="/products/demos/ios" className="p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500/40 text-indigo-300 font-medium">Demo iOS App →</Link>
          <Link href="/products/plugins/videxpulse-push-pwa" className="p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500/40 text-indigo-300 font-medium">WordPress Push &amp; PWA Plugin →</Link>
        </div>
      </section>
    </div>
  );
}
