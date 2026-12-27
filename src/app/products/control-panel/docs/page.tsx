import React from 'react';
import { Server } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';
import { ControlPanelDocsClient } from '@/components/ControlPanelDocsClient';

export const metadata = buildMetadata({
  title: 'Free Web Hosting Control Panel Documentation (Caddy, Nginx, WAF & Email) | VidexPulse',
  description:
    'Complete menu-by-menu documentation for the free VidexPulse Go Web Hosting Control Panel: choose Caddy or Nginx per site, Coraza-Caddy WAF, ModSecurity v3 OWASP CRS, Postfix/Dovecot/Roundcube email, WordPress + Redis low-RAM shared stacks, Custom Docker Apps, Native Apps, Databases & phpMyAdmin, FTP Users, SSL, Trivy Scanner, Backups, and AI-Pilot.',
  keywords: [
    'free web hosting control panel documentation',
    'free web control panel with caddy and nginx',
    'free control panel written in go',
    'Coraza Caddy WAF docs',
    'ModSecurity v3 OWASP CRS docs',
    'Postfix Dovecot Roundcube control panel',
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
          <span>Free Go Control Panel • Detailed Documentation</span>
        </span>
        <h1 className="text-3xl font-extrabold text-white">
          VidexPulse Free Control Panel — Complete User Guide
        </h1>
        <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
          Explore every menu in the <strong>free VidexPulse AI Web Hosting Control Panel</strong> written in <strong>Go</strong>—the <strong>first web panel where you can select Caddy or Nginx per website</strong> in Websites &amp; Proxy. Learn how to configure Coraza-Caddy &amp; ModSecurity v3 WAF (OWASP CRS v4), host Postfix/Dovecot/Roundcube email, deploy low-RAM shared WordPress + Redis stacks, manage databases with phpMyAdmin, and harden your Ubuntu or AlmaLinux server.
        </p>
      </div>

      <ControlPanelDocsClient />
    </div>
  );
}
