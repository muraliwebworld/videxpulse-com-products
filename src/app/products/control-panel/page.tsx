import React from 'react';
import Link from 'next/link';
import { Server, ShieldCheck, Terminal, Workflow, Bot, Layers } from 'lucide-react';
import { buildMetadata, SITE_URL } from '@/lib/seo';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { ControlPanelDownloadButton } from '@/components/ControlPanelDownloadButton';
import { ZoomableScreenshot } from '@/components/ScreenshotLightbox';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'VidexPulse Web Hosting Control Panel with AI (Ubuntu & AlmaLinux)',
  description:
    'Single-binary Go VPS control panel for Ubuntu & AlmaLinux. Bridges Caddy/Nginx, Docker, native Node/PHP/Joomla, n8n workflows, VidexPulse AI-Pilot, CrowdSec, Trivy, and TOTP 2FA.',
  keywords: [
    'VidexPulse Control Panel',
    'AI Web Hosting Control Panel',
    'Ubuntu VPS Panel',
    'AlmaLinux Control Panel',
    'Caddy Nginx Panel',
    'n8n Server Automation',
  ],
  path: '/products/control-panel',
});

export default async function ControlPanelPage() {
  const user = await getCurrentUser();
  const db = getDB();
  const rawBuild = db
    .prepare(
      `SELECT version, filename, size_bytes, sha256 FROM builds WHERE product_slug = 'control-panel' ORDER BY is_latest DESC, id DESC LIMIT 1`
    )
    .get() as { version: string; filename: string; size_bytes: number; sha256: string } | undefined;

  const latestBuild = rawBuild
    ? {
        version: String(rawBuild.version),
        filename: String(rawBuild.filename),
        size_bytes: Number(rawBuild.size_bytes),
        sha256: String(rawBuild.sha256),
      }
    : null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'VidexPulse Web Hosting Control Panel with AI',
    operatingSystem: 'Ubuntu 22.04/24.04 LTS, AlmaLinux 8/9',
    applicationCategory: 'DeveloperApplication',
    url: `${SITE_URL}/products/control-panel`,
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="space-y-5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
          <Server className="w-3.5 h-3.5" />
          <span>Ubuntu 22.04/24.04 &amp; AlmaLinux 8/9 • Single Go Binary</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          VidexPulse Web Hosting Control Panel with AI
        </h1>
        <p className="text-base text-slate-400 leading-relaxed">
          A single-binary Go daemon that bridges traditional hosting (Nginx, PHP/Joomla/WordPress, Node.js, MariaDB + phpMyAdmin) with modern container and AI automation (Caddy Auto-SSL, Docker Compose, n8n workflows, Ollama/OpenRouter MCP, CrowdSec, and Trivy)—without heavy PHP/Laravel panel bloat.
        </p>

        <ControlPanelDownloadButton initialUser={user} latestBuild={latestBuild} />
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/products/control-panel/docs"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-indigo-300 transition"
          >
            <span>Read Full Menu-by-Menu Documentation →</span>
          </Link>
          <a
            href="https://github.com/muraliwebworld/videxpulse-hosting-control-panel"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition"
          >
            <span>GitHub Repository ↗</span>
          </a>
          <a
            href="https://github.com/muraliwebworld/videxpulse-hosting-control-panel/releases"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-emerald-300 transition"
          >
            <span>GitHub Releases ↗</span>
          </a>
        </div>

        <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-900/60 shadow-2xl">
          <ZoomableScreenshot
            src="/screenshots/control-panel/vxpanel-ai-apps.png"
            alt="VidexPulse AI Web Hosting Control Panel Overview"
            priority
          />
        </div>
      </div>

      {/* Key Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            icon: <Layers className="w-5 h-5 text-indigo-400" />,
            title: 'Dual Proxy + Docker & Native Apps',
            desc: 'Caddy Auto-SSL + atomic nginx -t vhosts, custom SSL cert upload, Docker Compose stacks, plus native Node.js, PHP, and Joomla 5 apps.',
          },
          {
            icon: <Bot className="w-5 h-5 text-emerald-400" />,
            title: 'VidexPulse AI-Pilot & MCP',
            desc: 'Built-in JSON-RPC 2.0 MCP server and AI diagnostic drawer supporting OpenRouter cloud models and local Ollama.',
          },
          {
            icon: <ShieldCheck className="w-5 h-5 text-rose-400" />,
            title: 'Protection First ("Shield Mode")',
            desc: 'Mandatory TOTP 2FA, 5-attempt login lockout, CrowdSec IPS, UFW/Firewalld rules, Trivy CVE scanner, and AES-256-GCM S3 backups.',
          },
        ].map((f, i) => (
          <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
            {f.icon}
            <h2 className="text-base font-semibold text-white">{f.title}</h2>
            <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Installation Documentation */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2 text-white">
          <Terminal className="w-5 h-5 text-indigo-400" />
          <h2 className="text-xl font-bold">Step-by-Step Installation Documentation</h2>
        </div>

        <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
          <div>
            <h3 className="text-sm font-semibold text-white mb-1">1. Prerequisites</h3>
            <p>A fresh VPS running <strong>Ubuntu 22.04/24.04 LTS</strong> or <strong>AlmaLinux / Rocky / RHEL 8–10</strong> with root/sudo SSH access and ports 80, 443, and 8443 (initial setup) open.</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-1">2. Run the One-Line Bootstrap Installer</h3>
            <p className="mb-2">SSH into your server as root/sudo and run:</p>
            <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-emerald-300 overflow-x-auto">{`curl -fsSL https://www.videxpulse.com/install-scripts/install.sh -o install.sh && sudo bash install.sh --with-nginx`}</pre>
            <p className="mt-3 mb-2 text-slate-300">
              Or install directly from{' '}
              <a
                href="https://github.com/muraliwebworld/videxpulse-hosting-control-panel/releases"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-400 hover:underline"
              >
                GitHub Releases
              </a>
              :
            </p>
            <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-indigo-300 overflow-x-auto">{`curl -fsSL https://github.com/muraliwebworld/videxpulse-hosting-control-panel/releases/latest/download/install.sh -o install.sh && sudo bash install.sh --with-nginx`}</pre>
            <p className="mt-2 text-slate-400">
              The installer automatically downloads the binary, verifies its SHA-256 checksum, and sets up Docker (<code className="text-indigo-300">videxpulse_net</code>), Caddy, optional Nginx, CrowdSec IPS, Trivy, UFW/Firewalld, SELinux booleans (AlmaLinux), and <code className="text-indigo-300">vxpanel.service</code>.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-1">3. Point a Custom Domain &amp; Enroll 2FA</h3>
            <p>
              Point an A record (e.g. <code className="text-indigo-300">panel.yourdomain.com</code>) to your VPS IP, add the route in <strong>Websites &amp; Proxy → 127.0.0.1:8443</strong>, and scan the mandatory TOTP QR code on your first login.
            </p>
          </div>
        </div>
      </section>

      {/* Upgrade Documentation */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2 text-white">
          <Terminal className="w-5 h-5 text-emerald-400" />
          <h2 className="text-xl font-bold">Upgrading to a New Version</h2>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          Upgrading replaces only the <code className="text-indigo-300">/usr/local/bin/vxpanel</code> binary. All existing sites, SSL certificates, users, TOTP secrets, and Docker stacks in <code className="text-indigo-300">/var/lib/vxpanel/</code> are preserved automatically.
        </p>

        <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
          <div>
            <h3 className="text-sm font-semibold text-white mb-1">Option A — One-Line Upgrade via curl</h3>
            <p className="mb-2">SSH into your server as root/sudo and run:</p>
            <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-emerald-300 overflow-x-auto">{`sudo systemctl stop vxpanel && curl -fsSL https://www.videxpulse.com/install-scripts/install.sh -o install.sh && sudo bash install.sh --with-nginx && sudo systemctl restart caddy`}</pre>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-1">Option B — Manual Upgrade from Downloaded ZIP</h3>
            <p className="mb-2">If you downloaded the ZIP bundle above and uploaded the binary to your server:</p>
            <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-indigo-300 overflow-x-auto">{`unzip videxpulse-control-panel-*.zip
sudo systemctl stop vxpanel
sudo cp vxpanel-linux-amd64 /usr/local/bin/vxpanel   # use vxpanel-linux-arm64 on ARM64
sudo chmod +x /usr/local/bin/vxpanel
sudo systemctl start vxpanel
sudo systemctl restart caddy`}</pre>
          </div>
        </div>
      </section>

      {/* Workflow Integration */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Workflow className="w-5 h-5 text-amber-400" />
          <span>Event-Driven n8n Automation</span>
        </h2>
        <p className="text-xs text-slate-400 leading-relaxed">
          Every server event (<code className="text-indigo-300">proxy.502.spike</code>, <code className="text-indigo-300">server.ram.high</code>, <code className="text-indigo-300">ssl.expiring_soon</code>, <code className="text-indigo-300">auth.login.locked</code>, <code className="text-indigo-300">backup.completed</code>) is signed with <code className="text-indigo-300">X-VXPanel-Signature</code> (HMAC-SHA256) and dispatched to your n8n workflows for automated remediation.
        </p>
      </section>
    </div>
  );
}
