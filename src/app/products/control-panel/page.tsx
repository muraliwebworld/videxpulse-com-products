import React from 'react';
import Link from 'next/link';
import { Server, ShieldCheck, Terminal, Workflow, Bot, Layers } from 'lucide-react';
import { buildMetadata, SITE_URL } from '@/lib/seo';
import { getCurrentUser } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { ControlPanelDownloadButton } from '@/components/ControlPanelDownloadButton';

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
        <div>
          <Link
            href="/products/control-panel/docs"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-indigo-300 transition"
          >
            <span>Read Full Menu-by-Menu Documentation →</span>
          </Link>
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
            <p>A fresh VPS running <strong>Ubuntu 22.04/24.04 LTS</strong> or <strong>AlmaLinux / Rocky / RHEL 8–9</strong> with root/sudo SSH access and ports 80, 443, and 8443 (initial setup) open.</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-1">2. Download &amp; Upload Build to Your VPS</h3>
            <p className="mb-2">Sign in above to download the latest binary, then upload it alongside <code className="text-indigo-400">install.sh</code>:</p>
            <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-slate-200 overflow-x-auto">{`scp vxpanel-linux-amd64 ubuntu@YOUR_VPS_IP:/home/ubuntu/vxpanel
scp install.sh ubuntu@YOUR_VPS_IP:/home/ubuntu/install.sh`}</pre>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-1">3. Run the Bootstrap Installer</h3>
            <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-slate-200 overflow-x-auto">{`chmod +x /home/ubuntu/vxpanel /home/ubuntu/install.sh
sudo bash /home/ubuntu/install.sh --with-nginx`}</pre>
            <p className="mt-2 text-slate-400">
              The installer automatically sets up Docker (<code className="text-indigo-300">videxpulse_net</code>), Caddy, optional Nginx, CrowdSec IPS, Trivy, UFW/Firewalld, SELinux booleans (AlmaLinux), and <code className="text-indigo-300">vxpanel.service</code>.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-1">4. Point a Custom Domain &amp; Enroll 2FA</h3>
            <p>
              Point an A record (e.g. <code className="text-indigo-300">panel.yourdomain.com</code>) to your VPS IP, add the route in <strong>Websites &amp; Proxy → 127.0.0.1:8443</strong>, and scan the mandatory TOTP QR code on your first login.
            </p>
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
