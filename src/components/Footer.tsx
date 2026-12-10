import React from 'react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white text-xs">
              VP
            </div>
            <span className="font-bold text-sm text-white">VidexPulse</span>
          </div>
          <p className="leading-relaxed text-slate-400">
            Building AI-native server control panels, multi-channel push &amp; PWA cloud platforms, developer SDKs, WordPress plugins, and privacy-first Android apps.
          </p>
        </div>

        <div className="space-y-2.5">
          <h3 className="font-semibold text-white uppercase tracking-wider text-[11px]">Products</h3>
          <ul className="space-y-2">
            <li><Link href="/products/control-panel" className="hover:text-white transition">Web Hosting Control Panel with AI</Link></li>
            <li><Link href="/products/videxpulse-cloud" className="hover:text-white transition">VidexPulse Cloud (Push &amp; PWA)</Link></li>
            <li><Link href="/products/expense-tracker" className="hover:text-white transition">VidexPulse Expense Tracker (Android)</Link></li>
            <li><Link href="/products/plugins/videxpulse-push-pwa" className="hover:text-white transition">VidexPulse Push &amp; PWA WP Plugin</Link></li>
            <li><Link href="/products/plugins/push-notification-buddypress" className="hover:text-white transition">Push Notification for BuddyPress</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h3 className="font-semibold text-white uppercase tracking-wider text-[11px]">SDKs &amp; Demo Apps</h3>
          <ul className="space-y-2">
            <li><Link href="/products/sdks/web" className="hover:text-white transition">Web Push SDK</Link></li>
            <li><Link href="/products/sdks/android" className="hover:text-white transition">Android Push SDK</Link></li>
            <li><Link href="/products/sdks/ios" className="hover:text-white transition">iOS Push SDK</Link></li>
            <li><Link href="/products/demos/android" className="hover:text-white transition">Demo Android App</Link></li>
            <li><Link href="/products/demos/ios" className="hover:text-white transition">Demo iOS App</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h3 className="font-semibold text-white uppercase tracking-wider text-[11px]">Company &amp; Legal</h3>
          <ul className="space-y-2">
            <li><Link href="/community" className="hover:text-white transition">Community Forum</Link></li>
            <li><Link href="/support" className="hover:text-white transition">Support Center</Link></li>
            <li><Link href="/about" className="hover:text-white transition">About Us</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-white transition">Privacy Policy</Link></li>
            <li><Link href="/terms-and-conditions" className="hover:text-white transition">Terms &amp; Conditions</Link></li>
            <li><Link href="/profile" className="hover:text-white transition">My Profile &amp; 2FA</Link></li>
            <li><Link href="/login" className="hover:text-white transition">Customer Sign In</Link></li>
            <li><Link href="/register" className="hover:text-white transition">Create Account</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-200 bg-[#edf2f9] py-3.5 px-4 sm:px-6 text-center text-[11px] text-slate-700 font-medium">
        © {new Date().getFullYear()} VidexPulse. All rights reserved.
      </div>
    </footer>
  );
}
