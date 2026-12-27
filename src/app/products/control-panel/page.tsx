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
  title: 'Free Web Hosting Control Panel with Caddy, Nginx & AI (Go) | VidexPulse',
  description:
    'Free single-binary Go web hosting control panel for Ubuntu & AlmaLinux. The first free VPS control panel where you choose Caddy or Nginx per website—with Coraza-Caddy WAF, ModSecurity v3 OWASP CRS, Postfix/Dovecot/Roundcube email, Docker, WordPress + Redis, n8n, AI-Pilot, CrowdSec, Trivy, and TOTP 2FA.',
  keywords: [
    'free web hosting control panel',
    'free web control panel with caddy and nginx',
    'free control panel written in go',
    'free VPS panel Ubuntu AlmaLinux',
    'Coraza Caddy WAF control panel',
    'ModSecurity OWASP CRS Nginx panel',
    'free email hosting panel Postfix Roundcube',
    'VidexPulse Control Panel',
    'AI Web Hosting Control Panel',
    'Caddy Nginx dual proxy panel',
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
    name: 'VidexPulse Free Web Hosting Control Panel with AI',
    operatingSystem: 'Ubuntu 22.04/24.04 LTS, AlmaLinux 8/9',
    applicationCategory: 'DeveloperApplication',
    programmingLanguage: 'Go',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    description:
      'Free web hosting control panel written in Go with your choice of Caddy or Nginx per website, Coraza-Caddy & ModSecurity v3 OWASP CRS WAF, Postfix/Dovecot/Roundcube email, Docker, and AI-Pilot.',
    url: `${SITE_URL}/products/control-panel`,
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="space-y-5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
          <Server className="w-3.5 h-3.5" />
          <span>100% Free • Written in Go • Ubuntu 22.04/24.04 &amp; AlmaLinux 8/9</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          VidexPulse Free Web Hosting Control Panel (Caddy &amp; Nginx + AI)
        </h1>
        <p className="text-base text-slate-400 leading-relaxed">
          A <strong>free, single-binary Go web hosting control panel</strong>—and the <strong>first web panel where you can choose Caddy or Nginx per website</strong> right inside <strong>Websites &amp; Proxy</strong>. Bridges traditional hosting (Nginx + ModSecurity v3 WAF, PHP/Joomla/WordPress, Node.js, MariaDB + phpMyAdmin, Postfix/Dovecot/Roundcube email) with modern containers and AI (Caddy Auto-SSL + Coraza WAF, Docker Compose, low-RAM shared WordPress + Redis, n8n workflows, Ollama/OpenRouter MCP, CrowdSec, and Trivy)—without heavy PHP/Laravel bloat.
        </p>

        <div className="rounded-xl bg-gradient-to-r from-indigo-950/70 via-slate-900 to-emerald-950/60 border border-indigo-500/30 p-4 text-xs text-slate-200 leading-relaxed">
          <strong className="text-emerald-300">First Free Go Web Control Panel with Per-Site Caddy or Nginx Choice:</strong>{' '}
          Run modern apps on <strong>Caddy</strong> (Auto-SSL, HTTP/3, Coraza WAF + OWASP CRS v4) and legacy/custom sites on <strong>Nginx</strong> (atomic <code className="text-indigo-300">nginx -t</code> vhosts, custom headers/CSP, ModSecurity v3 + OWASP CRS v4) side by side on the same VPS—zero port conflicts, completely free.
        </div>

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
            title: 'Choose Caddy or Nginx Per Website',
            desc: 'First free Go web panel letting you pick Caddy (Auto-SSL + HTTP/3) or Nginx (atomic nginx -t vhosts & custom CSP) per domain, alongside Docker Compose, low-RAM shared WordPress + Redis, and native Node.js, PHP, and Joomla 5 apps.',
          },
          {
            icon: <ShieldCheck className="w-5 h-5 text-rose-400" />,
            title: 'Dual WAF: Coraza-Caddy + ModSecurity v3',
            desc: 'Built-in OWASP CRS v4 web firewall for BOTH Caddy (coraza-caddy/v2) and Nginx (ModSecurity v3) with Detection/Blocking modes, paranoia levels 1–4, WordPress/SPA profiles, rule exclusions, pagination, and Clear Logs.',
          },
          {
            icon: <Bot className="w-5 h-5 text-emerald-400" />,
            title: 'Email Hosting, AI-Pilot & Shield Security',
            desc: 'Postfix + Dovecot + Roundcube webmail with auto-SSL and SMTP/POP3/IMAP guides, VidexPulse AI-Pilot MCP, CrowdSec IPS, Fail2Ban toggle, Trivy CVE scanner, TOTP 2FA, and AES-256-GCM S3 backups.',
          },
        ].map((f, i) => (
          <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
            {f.icon}
            <h2 className="text-base font-semibold text-white">{f.title}</h2>
            <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* What's New in v1.0.13 */}
      <section className="bg-slate-900/70 border border-emerald-500/25 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-white">What&apos;s New (Through v1.0.13)</h2>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
            Free &amp; Security-Audited
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300 leading-relaxed">
          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
            <div className="font-semibold text-white">Coraza-Caddy WAF (OWASP CRS v4)</div>
            <p className="text-slate-400">One-click install of <code className="text-indigo-300">coraza-caddy/v2</code> for Caddy sites with embedded OWASP CRS v4, paranoia levels, app profiles, optional <code className="text-indigo-300">dnf versionlock</code> / <code className="text-indigo-300">apt-mark hold</code> hints, and automatic rollback.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
            <div className="font-semibold text-white">ModSecurity v3 WAF (Ubuntu &amp; AlmaLinux)</div>
            <p className="text-slate-400">Automated install on Debian/Ubuntu (<code className="text-indigo-300">apt-get</code>) and AlmaLinux/RHEL (<code className="text-indigo-300">dnf</code> + dynamic module build fallback), unified 20/page descending event viewer, one-click exclusions, Clear Logs, and <code className="text-indigo-300">copytruncate</code> logrotate.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
            <div className="font-semibold text-white">Email Hosting (Postfix + Dovecot + Roundcube)</div>
            <p className="text-slate-400">Create domain mailboxes, auto-issue mail SSL certificates, launch persistent Roundcube webmail with one click, view SMTP/POP3/IMAP &amp; DNS setup (MX/SPF/DKIM/DMARC), and protect mail auth with CrowdSec collections.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
            <div className="font-semibold text-white">Low-RAM WordPress + Redis &amp; Panel Hardening</div>
            <p className="text-slate-400">Optional shared <code className="text-indigo-300">vxpanel_mariadb</code> &amp; <code className="text-indigo-300">vxpanel_redis</code> mode saves RAM across multi-site WordPress stacks; plus 6 MB+ SQL CLI tip box, legacy Fail2Ban toggle, 100k-file/4 GiB ZIP extract, gzip caching, and full v1.0.13 security audit fixes.</p>
          </div>
        </div>
      </section>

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
            <h3 className="text-sm font-semibold text-white mb-1">3. After Installation: Cloud Firewall Networking (Lightsail / EC2), Credentials &amp; Domain Setup</h3>
            <p className="mb-2">
              Open the required ports in your cloud provider&apos;s firewall (for example, in <strong>AWS Lightsail → Instance → Networking → IPv4/IPv6 Firewall → + Add rule</strong>):
            </p>
            <div className="overflow-x-auto mb-3 rounded-lg border border-slate-800 bg-slate-950">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 px-3 font-medium">Application</th>
                    <th className="py-2 px-3 font-medium">Protocol</th>
                    <th className="py-2 px-3 font-medium">Port / Range</th>
                    <th className="py-2 px-3 font-medium">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 font-mono text-slate-200">
                  <tr>
                    <td className="py-1.5 px-3 font-sans">SSH</td>
                    <td className="py-1.5 px-3">TCP</td>
                    <td className="py-1.5 px-3 text-emerald-300">22</td>
                    <td className="py-1.5 px-3 font-sans text-slate-400">Server SSH access</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans">HTTP</td>
                    <td className="py-1.5 px-3">TCP</td>
                    <td className="py-1.5 px-3 text-emerald-300">80</td>
                    <td className="py-1.5 px-3 font-sans text-slate-400">Web traffic &amp; Let&apos;s Encrypt SSL challenges</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans">HTTPS</td>
                    <td className="py-1.5 px-3">TCP / UDP</td>
                    <td className="py-1.5 px-3 text-emerald-300">443</td>
                    <td className="py-1.5 px-3 font-sans text-slate-400">HTTPS &amp; HTTP/3 (Caddy / Nginx)</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans">Custom (VXPanel)</td>
                    <td className="py-1.5 px-3">TCP</td>
                    <td className="py-1.5 px-3 text-amber-300">8443</td>
                    <td className="py-1.5 px-3 font-sans text-slate-400">First-time login (<code className="text-indigo-300">https://&lt;SERVER-IP&gt;:8443</code>); close after domain mapping</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans">Custom (FTP)</td>
                    <td className="py-1.5 px-3">TCP</td>
                    <td className="py-1.5 px-3 text-slate-300">21, 40000-40100</td>
                    <td className="py-1.5 px-3 font-sans text-slate-400">Optional — only if using chrooted FTP Users</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-sans">Email (SMTP / IMAP / POP3)</td>
                    <td className="py-1.5 px-3">TCP</td>
                    <td className="py-1.5 px-3 text-slate-300">25, 465, 587, 993, 995</td>
                    <td className="py-1.5 px-3 font-sans text-slate-400">Optional — only if receiving external email or connecting external mail clients (local WordPress SMTP &amp; Roundcube work without opening <code className="text-indigo-300">ens3</code> ports)</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mb-2">
              View your generated login credentials on the server with <code className="text-indigo-300">sudo cat /etc/vxpanel/initial-credentials.txt</code>, log in at <code className="text-indigo-300">https://&lt;SERVER-IP&gt;:8443</code>, and scan the mandatory TOTP QR code on your first login.
            </p>
            <p>
              Finally, point an A record (e.g. <code className="text-indigo-300">panel.yourdomain.com</code>) to your VPS IP, add the route in <strong>Websites &amp; Proxy → 127.0.0.1:8443</strong>, and optionally remove port <code className="text-indigo-300">8443</code> from Lightsail/EC2 Networking once <code className="text-indigo-300">https://panel.yourdomain.com</code> is working on port <code className="text-indigo-300">443</code>.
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
