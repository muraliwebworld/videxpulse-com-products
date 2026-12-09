import React from 'react';
import { Server } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';
import { ControlPanelDocsClient } from '@/components/ControlPanelDocsClient';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'AI Web Hosting Control Panel Documentation — Menu-by-Menu Guide | VidexPulse',
  description:
    'Complete menu-by-menu documentation for the VidexPulse AI Web Hosting Control Panel: Websites & Proxy, WordPress + Redis multi-stack, Custom Docker Apps, Native Apps, Databases & phpMyAdmin, FTP Users, SSL, Trivy Scanner, Backups, and AI-Pilot.',
  keywords: [
    'VidexPulse Control Panel Documentation',
    'AI Web Hosting Control Panel Guide',
    'WordPress Redis Multi-Stack',
    'Caddy Auto-SSL Control Panel',
    'Docker Hosting Panel Docs',
  ],
  path: '/products/control-panel/docs',
});

export default function ControlPanelDocsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
          <Server className="w-3.5 h-3.5" />
          <span>Detailed Panel Documentation</span>
        </span>
        <h1 className="text-3xl font-extrabold text-white">
          VidexPulse Control Panel — Complete User Guide
        </h1>
        <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
          Explore every menu in the VidexPulse AI Web Hosting Control Panel using the interactive sidebar layout below. Learn how to map domains, deploy multiple WordPress + Redis or custom Docker stacks, manage databases with phpMyAdmin, configure FTP users, and harden your server.
        </p>
      </div>

      <ControlPanelDocsClient />
    </div>
  );
}
