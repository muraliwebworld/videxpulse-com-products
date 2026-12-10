import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bell,
  Blocks,
  Code2,
  Cpu,
  Puzzle,
  Server,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'VidexPulse — AI Control Panel, Push & PWA Cloud, SDKs & Mobile Apps',
  description:
    'Discover the VidexPulse product ecosystem: AI-native Web Hosting Control Panel for Ubuntu & AlmaLinux, VidexPulse Cloud Push & PWA platform, Web/Android/iOS SDKs, WordPress plugins, and Expense Tracker.',
  keywords: [
    'VidexPulse',
    'VidexPulse Cloud',
    'AI Web Hosting Control Panel',
    'Push Notifications SDK',
    'PWA Builder',
    'WordPress Push Plugin',
    'VidexPulse Expense Tracker',
  ],
  path: '/',
});

const PRODUCTS = [
  {
    href: '/products/control-panel',
    badge: 'Server & AI DevOps',
    title: 'AI Web Hosting Control Panel',
    desc: 'Single-binary Go control panel for Ubuntu & AlmaLinux bridging Nginx/Caddy, PHP/Node, Docker, n8n workflows, CrowdSec, Trivy, and VidexPulse AI-Pilot.',
    icon: <Server className="w-6 h-6 text-indigo-400" />,
  },
  {
    href: '/products/videxpulse-cloud',
    badge: 'SaaS Cloud Platform',
    title: 'VidexPulse Cloud',
    subtitle: '(Push, PWA & App Builder)',
    desc: '3-in-1 platform for multi-channel Push Notifications (Web Push, FCM, Android, iOS APNs), PWA Builder & Manifest Generator, and Website-to-Mobile App conversion.',
    icon: <Bell className="w-6 h-6 text-amber-400" />,
  },
  {
    href: '/products/expense-tracker',
    badge: 'Android App • Coming Soon',
    title: 'VidexPulse Expense Tracker',
    desc: 'Privacy-first Android app that monitors subscription activity, renewal windows, and expense patterns using local on-device parsing and Room database.',
    icon: <Wallet className="w-6 h-6 text-emerald-400" />,
  },
  {
    href: '/products/plugins/videxpulse-push-pwa',
    badge: 'WordPress Plugin',
    title: 'VidexPulse Push & PWA for WordPress',
    desc: 'Connect WordPress to VidexPulse Cloud with VAPID/FCM Web Push, auto-push on post publish, root-scoped Service Worker, and PWA manifest sync.',
    icon: <Puzzle className="w-6 h-6 text-sky-400" />,
  },
  {
    href: '/products/plugins/push-notification-buddypress',
    badge: 'WordPress.org Plugin',
    title: 'Push Notification for Post & BuddyPress',
    desc: 'Real-time WordPress post and BuddyPress community activity push notifications published on WordPress.org.',
    icon: <Blocks className="w-6 h-6 text-rose-400" />,
  },
];

const SDKS_AND_DEMOS = [
  { href: '/products/sdks/web', title: 'Web Push SDK', sub: 'Browser VAPID & Opt-In Prompt' },
  { href: '/products/sdks/android', title: 'Android Push SDK', sub: 'Kotlin / Java FCM SDK' },
  { href: '/products/sdks/ios', title: 'iOS Push SDK', sub: 'Swift APNs SDK' },
  { href: '/products/demos/android', title: 'Demo Android App', sub: 'Push & PWA Reference App' },
  { href: '/products/demos/ios', title: 'Demo iOS App', sub: 'Push & PWA Reference App' },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="border-b border-slate-800/80 bg-gradient-to-b from-indigo-950/30 via-slate-950 to-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
            <Cpu className="w-3.5 h-3.5" />
            <span>The VidexPulse Software &amp; Cloud Ecosystem</span>
          </div>
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight space-y-1">
            <span className="block">AI Web Hosting Control Panel</span>
            <span className="block text-indigo-300">Push &amp; PWA Cloud</span>
            <span className="block">AI Expense Tracker App</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto">
            From single-binary VPS hosting automation to multi-channel push notifications, developer SDKs, WordPress plugins, and mobile tools—built by VidexPulse.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/products/control-panel"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold text-white transition"
            >
              <span>Explore Control Panel</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/products/videxpulse-cloud"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sm font-semibold text-white transition"
            >
              <span>Explore VidexPulse Cloud</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Core Products Grid (Light Gray block matching header) */}
      <section className="bg-[#edf2f9] border-t border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-[#122033]">Core Products &amp; Platforms</h2>
            <p className="text-sm text-slate-600">Production-grade software built for developers, agencies, and businesses.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PRODUCTS.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="bg-white hover:bg-slate-50 border border-slate-200 hover:border-indigo-400 shadow-sm rounded-2xl p-6 flex flex-col justify-between space-y-5 transition group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200">{p.icon}</div>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                      {p.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#122033] leading-snug">
                    <span className="block">{p.title}</span>
                    {'subtitle' in p && p.subtitle && (
                      <span className="block text-sm font-medium text-slate-600 mt-0.5">{p.subtitle}</span>
                    )}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{p.desc}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 group-hover:translate-x-0.5 transition">
                  <span>View Product &amp; Docs</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SDKs & Demo Apps (Light Gray block matching Core Products) */}
      <section className="bg-[#edf2f9] border-b border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-[#122033] flex items-center gap-2">
                <Code2 className="w-6 h-6 text-indigo-600" />
                <span>VidexPulse Cloud SDKs &amp; Reference Demo Apps</span>
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Official open-source libraries and starter apps for Web, Android, and iOS.
              </p>
            </div>
            <Link href="/products/videxpulse-cloud" className="text-xs font-semibold text-indigo-600 hover:text-indigo-500">
              Visit VidexPulse Cloud Overview →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {SDKS_AND_DEMOS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="bg-white hover:bg-slate-50 border border-slate-200 hover:border-indigo-400 shadow-sm rounded-xl p-4 space-y-2 transition"
              >
                <Smartphone className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-semibold text-[#122033]">{item.title}</h3>
                <p className="text-xs text-slate-600">{item.sub}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
