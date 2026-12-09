'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowLeft,
  Bot,
  Code2,
  Database,
  Eye,
  FolderOpen,
  Globe,
  HardDriveUpload,
  Layers,
  Lock,
  ScanSearch,
  Settings,
  Terminal,
  UserCircle,
  UserPlus,
  Users,
} from 'lucide-react';

export interface PanelDocSection {
  id: string;
  label: string;
  route: string;
  badge: string;
  summary: string;
  steps: string[];
  notes?: string;
}

const DOC_SECTIONS: PanelDocSection[] = [
  {
    id: 'sites',
    label: 'Websites & Proxy',
    route: '/sites',
    badge: 'Dual Proxy',
    summary:
      'Map public domains to internal Docker containers or native application ports with automatic HTTPS via Caddy Auto-SSL or Nginx.',
    steps: [
      'Point your domain DNS A record to your VPS public IPv4 address.',
      'Click Add Website / Reverse Proxy, enter your domain (e.g. app.example.com) and upstream target (e.g. 127.0.0.1:8081 or https://127.0.0.1:8443).',
      'Select Caddy (Auto-SSL) for zero-config Let’s Encrypt certificates or Nginx, and toggle CrowdSec WAF protection per site.',
    ],
    notes: 'For HTTPS upstreams (such as proxying the panel itself on 127.0.0.1:8443), Caddy automatically enables TLS upstream transport.',
  },
  {
    id: 'stacks-custom',
    label: 'AI & App Stacks → Custom Docker',
    route: '/stacks/custom',
    badge: 'Docker Compose',
    summary:
      'Deploy any Docker Hub or GHCR image or paste a custom docker-compose.yml on the isolated videxpulse_net bridge network.',
    steps: [
      'Choose Docker Image mode (enter App Name, Image, Host Port, Container Port) or docker-compose.yml mode.',
      'All stack files and persistent volumes are stored under /var/lib/vxpanel/stacks/<stack-name>/.',
      'Use the quick-action bar on each deployed card to open Files, Database, FTP Users, Logs, Domain Mapping, or SSL Upload.',
    ],
  },
  {
    id: 'stacks-wordpress',
    label: 'AI & App Stacks → WordPress + Redis',
    route: '/stacks/wordpress',
    badge: 'Multi-Stack WP',
    summary:
      'Deploy one or multiple isolated WordPress 6 (PHP 8.3) + MariaDB 11.4 + Redis 7 object-cache stacks, each on its own localhost port.',
    steps: [
      'Enter a unique Stack Name (e.g. wordpress, wp-blog2), unique Host Port (e.g. 8081, 8082), and optional custom DB Name, DB User, and DB Password.',
      'Watch the live deployment progress bar while MariaDB, Redis, and WordPress initialize.',
      'Map your domain in Websites & Proxy to 127.0.0.1:<host_port>. The mapped domain badge appears automatically on the stack card.',
    ],
  },
  {
    id: 'stacks-ai',
    label: 'AI & App Stacks → n8n, Ollama & Qdrant',
    route: '/stacks/n8n  |  /stacks/ollama  |  /stacks/qdrant',
    badge: 'AI & Automation',
    summary:
      'One-click deployment for n8n Automation (Lite SQLite or Redis Queue Mode), Ollama Local AI LLM inference, and Qdrant Vector Database.',
    steps: [
      'Deploy n8n Lite for 1–2 GB RAM VPSs or n8n Queue Mode (Postgres + Redis + workers) for heavier workflows.',
      'Deploy Ollama Local AI (8 GB+ RAM recommended) to run local models (Qwen, Gemma, Llama) wired to VXPanel MCP.',
      'Deploy Qdrant Vector DB on 127.0.0.1:6333 / 6334 for RAG knowledge bases.',
    ],
  },
  {
    id: 'native-apps',
    label: 'Native Apps (No Docker)',
    route: '/apps/native',
    badge: 'Host Runtime',
    summary:
      'Deploy Node.js, PHP / Joomla 5, or static websites directly on the host using Nginx, PHP-FPM, and systemd without Docker overhead.',
    steps: [
      'Select the runtime (Node.js, PHP/Joomla, or Static), specify the App Name, Document Root (e.g. /var/www/myapp), and port.',
      'Upload application files via File Manager or FTP Users.',
      'Map your domain in Websites & Proxy to expose the app over HTTPS.',
    ],
  },
  {
    id: 'databases',
    label: 'Databases & phpMyAdmin',
    route: '/databases',
    badge: 'MariaDB 11.4',
    summary:
      'Inspect MariaDB databases across all running stacks, create databases, update user passwords, view connection settings, and launch phpMyAdmin.',
    steps: [
      'Click Deploy phpMyAdmin to start phpMyAdmin on 127.0.0.1:8088 with live progress tracking.',
      'Map a domain (e.g. pma.yourdomain.com → 127.0.0.1:8088) in Websites & Proxy to enable the direct Open phpMyAdmin button.',
      'Use Edit Password and Connection Info on any database card to manage credentials and host/port settings.',
    ],
  },
  {
    id: 'files',
    label: 'File Manager',
    route: '/files',
    badge: 'Chrooted Editor',
    summary:
      'Browse, edit, and upload website files and Docker stack assets safely inside /var/www, /var/lib/vxpanel/stacks, and /etc/vxpanel.',
    steps: [
      'Select a root directory or click Files from any deployed stack card to jump directly to its folder.',
      'Edit configuration files (such as docker-compose.yml, .env, or wp-config.php) with syntax-safe saving, or upload new assets.',
    ],
  },
  {
    id: 'ftp',
    label: 'FTP Users (vsftpd)',
    route: '/ftp',
    badge: 'Chrooted FTP',
    summary:
      'Create and manage chrooted vsftpd FTP accounts scoped to specific stack or website directories for FileZilla and SFTP/FTP clients.',
    steps: [
      'Create an FTP user with a username, strong password, and chroot home directory (inside /var/lib/vxpanel/stacks or /var/www).',
      'Ensure TCP port 21 and passive port range 40000–40100 are allowed in your server firewall / cloud security group.',
      'Reset FTP passwords or delete FTP users at any time without affecting your website files.',
    ],
  },
  {
    id: 'ssl',
    label: 'SSL Monitor',
    route: '/ssl',
    badge: 'TLS & Custom Certs',
    summary:
      'Monitor Caddy Auto-SSL certificate status and expiration dates, or upload custom SSL certificates (.crt and .key) for any domain.',
    steps: [
      'Inspect active certificate expiration dates across all configured domains.',
      'To use a commercial or Cloudflare Origin certificate, upload the PEM certificate and private key in the Custom SSL section.',
    ],
  },
  {
    id: 'visitors',
    label: 'Visitors (10d)',
    route: '/visitors',
    badge: 'Access Analytics',
    summary:
      'View 10-day visitor traffic, top requested paths, HTTP status codes, and client IP summaries parsed from proxy access logs.',
    steps: [
      'Open Visitors (10d) to inspect recent traffic across your proxied domains without external analytics scripts.',
    ],
  },
  {
    id: 'scanner',
    label: 'Vuln Scanner (Trivy)',
    route: '/scanner',
    badge: 'CVE & OS Audit',
    summary:
      'Audit pending OS package updates (apt/dnf), SSH/firewall posture, and container CVEs using the Trivy vulnerability scanner.',
    steps: [
      'Trivy is installed automatically during panel setup (or click Install Trivy inside the scanner UI if absent).',
      'Click Run Security & Update Scan to inspect findings (first run downloads the Trivy CVE DB and may take up to 60s).',
      'To patch container CVEs, run "docker compose pull && docker compose up -d" in /var/lib/vxpanel/stacks/<stack>, or run "trivy image --ignore-unfixed --severity HIGH,CRITICAL <image>" to see which CVEs have an upstream fix.',
    ],
    notes: 'Database and Redis containers are bound to the internal videxpulse_net network (never exposed publicly), and web containers listen only on 127.0.0.1 behind Caddy/Nginx and CrowdSec WAF.',
  },
  {
    id: 'backups',
    label: 'Backups',
    route: '/backups',
    badge: 'AES-256-GCM S3',
    summary:
      'Configure automated encrypted backups of panel databases, site configs, and stack volumes to any S3-compatible bucket.',
    steps: [
      'Enter your S3 endpoint, bucket, access keys, and encryption passphrase, then enable the schedule or trigger a manual backup.',
      'Decrypt archives offline using vxpanel decrypt-backup.',
    ],
  },
  {
    id: 'events',
    label: 'Events & n8n',
    route: '/events',
    badge: 'SSE & Webhooks',
    summary:
      'Stream real-time server events (deployments, SSL renewals, security alerts) and forward them to n8n webhook endpoints.',
    steps: [
      'Register an n8n webhook URL to automate Slack/Telegram/email notifications whenever server events occur.',
    ],
  },
  {
    id: 'users-profile',
    label: 'Users & My Profile',
    route: '/users  |  /profile',
    badge: 'RBAC & 2FA',
    summary:
      'Manage panel administrators, enforce mandatory TOTP 2FA, reset user passwords/2FA, and update your own password.',
    steps: [
      'In Users, create additional accounts, reset forgotten user passwords, or reset TOTP 2FA enrollment.',
      'In My Profile, update your own password (requires Current Password + New Password).',
    ],
  },
  {
    id: 'settings',
    label: 'Settings (Status, Firewall, Banned IPs, Shield)',
    route: '/settings/*',
    badge: 'Hardening',
    summary:
      'Control systemd services (Caddy, Nginx, Docker, CrowdSec), manage UFW/Firewalld rules, unban CrowdSec IPs, and harden SSH.',
    steps: [
      'Open Firewall Rules to allow or deny TCP/UDP ports.',
      'Open Banned IPs to review and unban IPs blocked by CrowdSec IPS.',
      'Open Security Shield to disable root SSH password login or audit SSH posture.',
    ],
  },
  {
    id: 'terminal-ai',
    label: 'Browser Terminal & VidexPulse AI-Pilot',
    route: '/terminal',
    badge: 'CLI & MCP AI',
    summary:
      'Access an interactive root shell in the browser and use VidexPulse AI-Pilot (OpenRouter or local Ollama) for MCP-backed server diagnostics.',
    steps: [
      'Use Browser Terminal for direct CLI access without opening an external SSH client.',
      'Click VidexPulse AI-Pilot in the top bar to ask natural-language questions about RAM/CPU usage, Caddy/Nginx logs, or Docker containers.',
    ],
  },
];

function iconFor(id: string) {
  switch (id) {
    case 'sites':
      return <Globe className="w-4 h-4" />;
    case 'stacks-custom':
    case 'stacks-wordpress':
    case 'stacks-ai':
      return <Layers className="w-4 h-4" />;
    case 'native-apps':
      return <Code2 className="w-4 h-4" />;
    case 'databases':
      return <Database className="w-4 h-4" />;
    case 'files':
      return <FolderOpen className="w-4 h-4" />;
    case 'ftp':
      return <UserPlus className="w-4 h-4" />;
    case 'ssl':
      return <Lock className="w-4 h-4" />;
    case 'visitors':
      return <Eye className="w-4 h-4" />;
    case 'scanner':
      return <ScanSearch className="w-4 h-4" />;
    case 'backups':
      return <HardDriveUpload className="w-4 h-4" />;
    case 'events':
      return <Activity className="w-4 h-4" />;
    case 'users-profile':
      return <Users className="w-4 h-4" />;
    case 'settings':
      return <Settings className="w-4 h-4" />;
    default:
      return <Terminal className="w-4 h-4" />;
  }
}

export function ControlPanelDocsClient() {
  const [activeId, setActiveId] = useState<string>('sites');

  const selectSection = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(`doc-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/products/control-panel"
          className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to AI Web Hosting Control Panel</span>
        </Link>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Bot className="w-4 h-4 text-indigo-400" />
          <span>Panel Menu Documentation</span>
          <span className="text-slate-600">•</span>
          <UserCircle className="w-4 h-4 text-emerald-400" />
          <Link href="/support" className="text-indigo-400 hover:underline">
            Need Help? Open Support
          </Link>
        </div>
      </div>

      {/* Same Left Sidebar + Right Content Layout as the Control Panel */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex flex-col md:flex-row min-h-[700px]">
        <aside className="w-full md:w-72 border-b md:border-b-0 md:border-r border-slate-800 bg-slate-900/60 p-4 space-y-1 shrink-0">
          <div className="px-3 pb-2 mb-2 border-b border-slate-800">
            <div className="text-xs font-bold text-white">VidexPulse Control Panel</div>
            <div className="text-[11px] text-slate-400">Menu-by-Menu Guide</div>
          </div>
          {DOC_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => selectSection(sec.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-left transition ${
                activeId === sec.id
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              {iconFor(sec.id)}
              <span className="truncate">{sec.label}</span>
            </button>
          ))}
        </aside>

        <main className="flex-1 p-6 sm:p-8 space-y-6">
          {DOC_SECTIONS.map((sec) => (
            <section
              key={sec.id}
              id={`doc-${sec.id}`}
              onMouseEnter={() => setActiveId(sec.id)}
              className={`rounded-2xl border p-6 space-y-3 transition ${
                activeId === sec.id
                  ? 'bg-slate-900/90 border-indigo-500/40'
                  : 'bg-slate-900/50 border-slate-800'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <span className="text-indigo-400">{iconFor(sec.id)}</span>
                  <span>{sec.label}</span>
                </h2>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
                    {sec.badge}
                  </span>
                  <code className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-[11px] text-slate-300">
                    {sec.route}
                  </code>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{sec.summary}</p>

              <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-300 leading-relaxed">
                {sec.steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>

              {sec.notes && (
                <div className="text-[11px] text-indigo-300 bg-indigo-950/30 border border-indigo-500/20 rounded-lg px-3 py-2">
                  <strong>Tip:</strong> {sec.notes}
                </div>
              )}
            </section>
          ))}
        </main>
      </div>
    </div>
  );
}
