'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Shield,
  X,
} from 'lucide-react';
import type { SessionUser } from '@/lib/auth';

const PRODUCT_LINKS = [
  { href: '/products/control-panel', label: 'Control Panel', desc: 'AI Web Hosting Control Panel' },
  { href: '/products/videxpulse-cloud', label: 'VidexPulse Cloud', desc: 'Push, PWA & App Builder' },
  { href: '/products/expense-tracker', label: 'Expense Tracker', desc: 'Privacy-First Android App' },
  { href: '/products/sdks', label: 'SDKs', desc: 'Web, Android, iOS & Demo Apps' },
  { href: '/products/plugins/videxpulse-push-pwa', label: 'WP Plugins', desc: 'WordPress Push & BuddyPress' },
];

export function Navbar({ user }: { user: SessionUser | null }) {
  const [open, setOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.reload();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="h-9 w-9 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white text-sm">
            VP
          </div>
          <div>
            <span className="font-bold text-base tracking-tight text-white">VidexPulse</span>
            <span className="hidden lg:inline-block ml-2 text-[11px] text-slate-400">
              AI &amp; Cloud Products
            </span>
          </div>
        </Link>

        {/* Desktop & Tablet Navigation */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300">
          <div
            className="relative"
            onMouseEnter={() => setProductsOpen(true)}
            onMouseLeave={() => setProductsOpen(false)}
          >
            <button
              type="button"
              onClick={() => setProductsOpen((v) => !v)}
              aria-expanded={productsOpen}
              className="inline-flex items-center gap-1 py-2 hover:text-white transition"
            >
              <span>Products</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${productsOpen ? 'rotate-180' : ''}`} />
            </button>

            {productsOpen && (
              <div className="absolute left-0 top-full pt-1 w-64 z-50">
                <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-2 space-y-1">
                  {PRODUCT_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setProductsOpen(false)}
                      className="block px-3 py-2 rounded-lg hover:bg-slate-800/80 transition"
                    >
                      <div className="text-xs font-semibold text-white">{item.label}</div>
                      <div className="text-[11px] text-slate-400">{item.desc}</div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link href="/community" className="hover:text-white transition">
            Forum
          </Link>
          <Link href="/support" className="hover:text-white transition">
            Support
          </Link>
          <Link href="/about" className="hover:text-white transition">
            About Us
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-2.5 text-xs shrink-0">
          {user ? (
            <>
              <span className="hidden lg:inline text-slate-400">
                Hi, <strong className="text-white">{user.name}</strong>
              </span>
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

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950 px-4 py-4 space-y-3 text-sm text-slate-300">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Products
            </div>
            <div className="pl-2 space-y-1 border-l border-slate-800">
              {PRODUCT_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block py-1.5 text-slate-300 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <Link href="/community" onClick={() => setOpen(false)} className="block py-1.5">
            Forum
          </Link>
          <Link href="/support" onClick={() => setOpen(false)} className="block py-1.5">
            Support
          </Link>
          <Link href="/about" onClick={() => setOpen(false)} className="block py-1.5">
            About Us
          </Link>

          <div className="pt-2 border-t border-slate-800 flex gap-2">
            {user ? (
              <>
                {user.role === 'admin' && (
                  <Link href="/admin" onClick={() => setOpen(false)} className="px-3 py-1.5 rounded bg-indigo-600 text-white text-xs">
                    Admin
                  </Link>
                )}
                <button onClick={handleLogout} className="px-3 py-1.5 rounded bg-slate-800 text-white text-xs">
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)} className="px-3 py-1.5 rounded bg-slate-800 text-white text-xs">
                  Sign In
                </Link>
                <Link href="/register" onClick={() => setOpen(false)} className="px-3 py-1.5 rounded bg-indigo-600 text-white text-xs">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
