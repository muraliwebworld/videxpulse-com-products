import React from 'react';
import { BellRing, CalendarCheck, Database, Lock, Receipt, Wallet } from 'lucide-react';
import { buildMetadata, SITE_URL } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'VidexPulse Expense Tracker — Privacy-First Android Subscription & Expense App',
  description:
    'VidexPulse Expense Tracker is a privacy-first Android app built with Kotlin, Jetpack Compose, and Room that monitors subscriptions, renewal windows, payment confirmations, and recurring expenses locally.',
  keywords: [
    'VidexPulse Expense Tracker',
    'Android Expense Tracker',
    'Subscription Tracker Android',
    'Privacy-First Finance App',
    'Jetpack Compose Room App',
  ],
  path: '/products/expense-tracker',
});

export default function ExpenseTrackerPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'VidexPulse Expense Tracker',
    operatingSystem: 'Android (API 36)',
    applicationCategory: 'FinanceApplication',
    url: `${SITE_URL}/products/expense-tracker`,
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
            <Wallet className="w-3.5 h-3.5" />
            <span>Android (Kotlin • Jetpack Compose • API 36)</span>
          </span>
          <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium">
            Coming Soon on Google Play Store
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">VidexPulse Expense Tracker</h1>
        <p className="text-base text-slate-400 leading-relaxed">
          A privacy-first Android application designed to eliminate the friction of recurring financial admin. VidexPulse Expense Tracker automatically monitors subscription activity, renewal windows, payment confirmations, and expense patterns using local on-device parsing and a clean operational dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[
          {
            icon: <CalendarCheck className="w-5 h-5 text-emerald-400" />,
            title: 'Subscription Intelligence',
            desc: 'Track active subscriptions, renewal dates, upcoming billing reminders, and spot duplicate or unexpected recurring charges before they renew.',
          },
          {
            icon: <Receipt className="w-5 h-5 text-indigo-400" />,
            title: 'Local Invoice & Receipt Parsing',
            desc: 'Parses invoice-like text, SMS transaction alerts, and receipt content locally on your device to extract merchant, amount, date, and category.',
          },
          {
            icon: <Lock className="w-5 h-5 text-amber-400" />,
            title: '100% Privacy-First Architecture',
            desc: 'Local-first Room SQLite persistence and on-device processing—sensitive financial data stays on your Android device without chat bloat.',
          },
          {
            icon: <BellRing className="w-5 h-5 text-sky-400" />,
            title: 'Operational Dashboard & Status Chips',
            desc: 'Summary cards for monthly spend, upcoming renewals, and status chips for paid, due, renew, and canceled services.',
          },
        ].map((f, i) => (
          <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
            {f.icon}
            <h2 className="text-base font-semibold text-white">{f.title}</h2>
            <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>

      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Database className="w-5 h-5 text-indigo-400" />
          <span>Technical Stack</span>
        </h2>
        <p className="text-xs text-slate-400">
          Built with <strong>Kotlin 2.x</strong>, <strong>Jetpack Compose</strong>, <strong>Android SDK (API 36)</strong>, <strong>Room Database</strong>, <strong>Coroutines + Flow</strong>, and <strong>MVVM</strong> architecture. Publishing soon on Google Play Store.
        </p>
      </section>
    </div>
  );
}
