'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X, Shield, LogIn, LogOut, LayoutDashboard } from 'lucide-react';
import type { SessionUser } from '@/lib/auth';

export function Navbar({ user }: { user: SessionUser | null }) {
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.reload();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white text-sm">
            VP
          </div>
          <div>
            <span className="font-bold text-base tracking-tight text-white">VidexPulse</span>
            <span className="hidden sm:inline-block ml-2 text-[11px] text-slate-400">
              AI &amp; Cloud Products
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300">
          <Link href="/products/control-panel" className="hover:text-white transition">Control Panel</Link>
          <Link href="/products/videxpulse-cloud" className="hover:text-white transition">VidexPulse Cloud</Link>
          <Link href="/products/expense-tracker" className="hover:text-white transition">Expense Tracker</Link>
          <Link href="/products/sdks" className="hover:text-white transition">SDKs</Link>
          <Link href="/products/plugins/videxpulse-push-pwa" className="hover:text-white transition">WP Plugins</Link>
          <Link href="/support" className="hover:text-white transition">Support</Link>
          <Link href="/about" className="hover:text-white transition">About</Link>
        </nav>

        <div className="hidden md:flex items-center gap-2.5 text-xs">
          {user ? (
            <>
              <span className="text-slate-400">Hi, <strong className="text-white">{user.name}</strong></span>
              {user.role === 'admin' && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Admin</span>
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Register</span>
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="md:hidden p-2 text-slate-300 hover:text-white"
          aria-label="Toggle Menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950 px-4 py-4 space-y-2 text-sm text-slate-300">
          <Link href="/products/control-panel" onClick={() => setOpen(false)} className="block py-1.5">Control Panel with AI</Link>
          <Link href="/products/videxpulse-cloud" onClick={() => setOpen(false)} className="block py-1.5">VidexPulse Cloud</Link>
          <Link href="/products/expense-tracker" onClick={() => setOpen(false)} className="block py-1.5">Expense Tracker</Link>
          <Link href="/products/sdks" onClick={() => setOpen(false)} className="block py-1.5">SDKs</Link>
          <Link href="/products/plugins/videxpulse-push-pwa" onClick={() => setOpen(false)} className="block py-1.5">WordPress Plugins</Link>
          <Link href="/support" onClick={() => setOpen(false)} className="block py-1.5">Support</Link>
          <Link href="/about" onClick={() => setOpen(false)} className="block py-1.5">About Us</Link>
          <div className="pt-2 border-t border-slate-800 flex gap-2">
            {user ? (
              <>
                {user.role === 'admin' && (
                  <Link href="/admin" onClick={() => setOpen(false)} className="px-3 py-1.5 rounded bg-indigo-600 text-white text-xs">Admin</Link>
                )}
                <button onClick={handleLogout} className="px-3 py-1.5 rounded bg-slate-800 text-white text-xs">Sign Out</button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)} className="px-3 py-1.5 rounded bg-slate-800 text-white text-xs">Sign In</Link>
                <Link href="/register" onClick={() => setOpen(false)} className="px-3 py-1.5 rounded bg-indigo-600 text-white text-xs">Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
