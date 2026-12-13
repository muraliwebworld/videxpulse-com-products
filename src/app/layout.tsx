import React from 'react';
import type { Metadata } from 'next';
import './globals.css';
import { getCurrentUser } from '@/lib/auth';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { VisitorTracker } from '@/components/VisitorTracker';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
  },
  title: {
    default: 'VidexPulse — AI Control Panel, Push & PWA Cloud, SDKs & Mobile Apps',
    template: '%s | VidexPulse',
  },
  description:
    'Explore VidexPulse products: AI-native VPS Web Hosting Control Panel, VidexPulse Cloud Push & PWA platform, Web/Android/iOS SDKs, WordPress plugins, and VidexPulse Expense Tracker.',
  keywords: [
    'VidexPulse',
    'AI Web Hosting Control Panel',
    'VPS Control Panel',
    'Push Notifications',
    'PWA Builder',
    'WordPress Push Plugin',
    'Expense Tracker Android',
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <html lang="en" className="dark">
      <head>
        <link id="site-favicon-link" rel="icon" type="image/x-icon" href="/favicon.ico" />
      </head>
      <body className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
        <VisitorTracker />
        <Navbar user={user} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
