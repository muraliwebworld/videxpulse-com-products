'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ZoomableScreenshot } from '@/components/ScreenshotLightbox';
import {
  Activity,
  ArrowLeft,
  ArrowUpCircle,
  Ban,
  Bot,
  Clock,
  Code2,
  Database,
  Eye,
  Flame,
  FolderOpen,
  Globe,
  HardDrive,
  HardDriveUpload,
  Layers,
  Lock,
  Mail,
  Palette,
  Power,
  RotateCw,
  ScanSearch,
  Server,
  ServerCog,
  Settings,
  Shield,
  ShieldCheck,
  Terminal,
  UserCircle,
  UserPlus,
  Users,
} from 'lucide-react';

export interface PanelDocSection {
  id: string;
  label: string;
  group?: 'AI & App Stacks' | 'Utilities and Settings';
  route: string;
  badge: string;
  summary: string;
  steps: string[];
  notes?: string;
  screenshot?: string;
  screenshotAlt?: string;
}

const DOC_SECTIONS: PanelDocSection[] = [
  {
    id: 'sites',
    label: 'Websites & Proxy',
    route: '/sites',
    badge: 'Caddy or Nginx Choice',
    summary:
      'The first free Go web control panel where you can choose Caddy or Nginx per website according to your needs. Map public domains to internal Docker containers or native application ports with automatic HTTPS via Caddy Auto-SSL (HTTP/3) or atomic Nginx vhosts, plus per-domain WAF controls, Redirects/Rewrites, and custom Nginx/Apache directives.',
    steps: [
      'Point your domain DNS A record to your VPS public IPv4 address.',
      'Select a Stack / App Category (n8n, WordPress, phpMyAdmin, Custom Docker, Qdrant, Ollama, Native Apps), choose your deployed instance or custom port, and select your preferred Proxy Engine: Caddy (Auto-SSL + HTTP/3) or Nginx (atomic nginx -t vhosts behind Caddy edge TLS).',
      'Click WAF on any site row to configure Detection Only / Blocking / Off mode, paranoia level (1–4), application profile (Generic, WordPress, SPA + JSON API), and structured rule exclusions—powered by Coraza-Caddy or ModSecurity v3.',
      'Use Redirects to configure 301/302 redirects and internal rewrites, or Settings to tune client_max_body_size, timeouts, gzip, security headers, and custom Nginx/Apache directives.',
    ],
    notes: 'For WordPress + React setups under a subpath (e.g. /management/), place proxy_redirect /management/ rules above proxy_redirect /. Access and Error log modals include a Clear Log button for Nginx sites (Caddy logs remain in systemd journald).',
    screenshot: '/screenshots/control-panel/vxpanel-websites-proxy.png',
    screenshotAlt: 'Websites and Reverse Proxy management in VidexPulse Control Panel',
  },
  {
    id: 'stacks-overview',
    label: 'Overview',
    group: 'AI & App Stacks',
    route: '/stacks',
    badge: 'Stack Hub',
    summary:
      'Central hub for launching isolated Docker Compose stacks on the videxpulse_net bridge network: Custom Docker Apps, WordPress + Redis, n8n Automation, Ollama Local AI, and Qdrant Vector DB.',
    steps: [
      'Select any stack category from the AI & App Stacks overview or the left sidebar.',
      'All deployments, Start/Restart/Stop controls, and Deletions run asynchronously with a global top progress bar so you can navigate freely.',
    ],
    screenshot: '/screenshots/control-panel/vxpanel-ai-apps.png',
    screenshotAlt: 'AI and App Stacks overview in VidexPulse Control Panel',
  },
  {
    id: 'stacks-custom',
    label: 'Custom Docker',
    group: 'AI & App Stacks',
    route: '/stacks/custom',
    badge: 'Docker & GitHub',
    summary:
      'Deploy any Docker Hub/GHCR image, paste a custom docker-compose.yml, or pull directly from a GitHub repository on the isolated videxpulse_net bridge network.',
    steps: [
      'Choose Docker Image, docker-compose.yml, or GitHub Repo mode (clones/pulls your repo and builds from docker-compose.yml or Dockerfile).',
      'Use the quick-action bar on each deployed card to manage Env Vars (.env), Files, Database, FTP Users, Logs, Domain Mapping, or SSL Upload.',
    ],
    screenshot: '/screenshots/control-panel/vxpanel-custom-docker-apps.png',
    screenshotAlt: 'Custom Docker Apps deployment in VidexPulse Control Panel',
  },
  {
    id: 'stacks-wordpress',
    label: 'WordPress + Redis',
    group: 'AI & App Stacks',
    route: '/stacks/wordpress',
    badge: 'Multi-Stack WP',
    summary:
      'Deploy one or multiple isolated WordPress 6 (PHP 8.3) + MariaDB 11.4 + Redis 7 object-cache stacks, each on its own localhost port—with an optional Low-RAM Shared MariaDB & Redis mode.',
    steps: [
      'Enter a unique Stack Name (e.g. wp-site2), unique Host Port (e.g. 8081, 8082), and optional custom DB Name, DB User, and DB Password.',
      'Keep "Use shared MariaDB & Redis (Low RAM)" checked to share vxpanel_mariadb and vxpanel_redis across multiple WordPress sites and cut memory usage dramatically on smaller VPS plans.',
      'Watch the live deployment progress bar while MariaDB, Redis, and WordPress initialize.',
      'Map your domain in Websites & Proxy (choose Caddy or Nginx) to 127.0.0.1:<host_port>. The mapped domain badge appears automatically on the stack card.',
    ],
    notes: 'All WordPress DB hostnames use unique stack-prefixed DNS names (e.g. <stack>-db-1:3306) so multi-stack deployments never collide on videxpulse_net. Low-RAM MariaDB flags are enabled by default.',
    screenshot: '/screenshots/control-panel/wordpress-redis-stacks.png',
    screenshotAlt: 'WordPress and Redis multi-stack management in VidexPulse Control Panel',
  },
  {
    id: 'stacks-n8n',
    label: 'n8n Automation',
    group: 'AI & App Stacks',
    route: '/stacks/n8n',
    badge: 'Workflow Engine',
    summary:
      'Deploy n8n Automation in Lite mode (SQLite WAL on port 5678) or Queue mode (PostgreSQL + Redis + scalable workers on port 5679).',
    steps: [
      'Select n8n Lite for compact 1–2 GB RAM VPS setups or n8n Queue Mode for parallel workflow execution.',
      'Map a subdomain in Websites & Proxy to access the n8n editor over HTTPS and wire it to Events & n8n.',
    ],
    screenshot: '/screenshots/control-panel/n8n-automation.png',
    screenshotAlt: 'n8n Automation stack in VidexPulse Control Panel',
  },
  {
    id: 'stacks-ollama',
    label: 'Ollama Local AI',
    group: 'AI & App Stacks',
    route: '/stacks/ollama',
    badge: 'Local LLM',
    summary:
      'Run self-hosted LLM inference with Ollama on 127.0.0.1:11434 wired directly to VidexPulse AI-Pilot and MCP diagnostics.',
    steps: [
      'Deploy Ollama Local AI (8 GB+ RAM recommended) and configure CPU thread limits if needed.',
      'Pull local models such as Qwen, Gemma, or Llama and select Ollama inside the VidexPulse AI-Pilot drawer.',
    ],
    screenshot: '/screenshots/control-panel/ollama-local-run.png',
    screenshotAlt: 'Ollama Local AI stack in VidexPulse Control Panel',
  },
  {
    id: 'stacks-qdrant',
    label: 'Qdrant Vector DB',
    group: 'AI & App Stacks',
    route: '/stacks/qdrant',
    badge: 'Vector Search',
    summary:
      'Deploy a high-speed Qdrant vector similarity database on 127.0.0.1:6333 (REST) and 6334 (gRPC) for RAG and AI knowledge bases.',
    steps: [
      'Click Deploy Stack to launch Qdrant with persistent storage under /var/lib/vxpanel/stacks/qdrant.',
      'Connect your n8n AI agents or applications to Qdrant over the internal videxpulse_net network.',
    ],
    screenshot: '/screenshots/control-panel/qdrant-vector-db.png',
    screenshotAlt: 'Qdrant Vector DB stack in VidexPulse Control Panel',
  },
  {
    id: 'native-apps',
    label: 'Native Apps (No Docker)',
    route: '/apps/native',
    badge: 'PHP & Node.js',
    summary:
      'Deploy Node.js, PHP / Joomla 5, or static websites directly on the host using systemd, and install or uninstall multiple PHP (8.2–latest) and Node.js (up to latest) versions.',
    steps: [
      'Install your desired PHP or Node.js runtime version from the Runtime Versions panel at the top.',
      'Create a Native App by selecting the runtime, runtime version, document root (/var/www/<name>), and localhost port.',
      'Map your domain in Websites & Proxy to expose the app over HTTPS.',
    ],
    screenshot: '/screenshots/control-panel/native-apps-non-docker-apps.png',
    screenshotAlt: 'Native Apps and PHP/Node.js runtime version manager in VidexPulse Control Panel',
  },
  {
    id: 'databases',
    label: 'Databases & phpMyAdmin',
    route: '/databases',
    badge: 'MariaDB 11.4',
    summary:
      'Create and delete standalone MariaDB databases, update user passwords, inspect connection settings, and deploy/stop/view logs for phpMyAdmin.',
    steps: [
      'Select any running MariaDB container from the dropdown to create standalone or Native App databases.',
      'Click Deploy phpMyAdmin to start phpMyAdmin on 127.0.0.1:8088, map a domain under Websites & Proxy → phpMyAdmin, or stop it anytime with Stop phpMyAdmin.',
      'Use Edit Password to update DB user credentials (passwords are passed via stdin/MYSQL_PWD and synced into matching stack docker-compose.yml files automatically).',
      'Expand the "Large SQL Import / Increase 6 MB Limit (CLI)" tip box inside Databases for copyable CLI commands to import SQL backups larger than 6 MB or raise the upload limit.',
      'Use Delete on standalone databases (WordPress stack databases are removed automatically when deleting their parent stack).',
    ],
    screenshot: '/screenshots/control-panel/mariadb.png',
    screenshotAlt: 'Databases and phpMyAdmin management in VidexPulse Control Panel',
  },
  {
    id: 'files',
    label: 'File Manager',
    route: '/files',
    badge: 'ZIP & Permissions',
    summary:
      'Browse, edit, upload, unzip, compress to ZIP, download, and update Unix permissions (chmod) for website files and Docker stack assets.',
    steps: [
      'Click Upload & Unzip to upload a .zip archive (supports up to 100,000 files / 4 GiB total with symlink-escape protection) and extract it directly into a target folder, or click Extract on any existing .zip file.',
      'Select multiple files/folders via checkboxes and click Compress to ZIP, then click Download to save the archive.',
      'Click any file or folder permission badge (e.g. 0644 / 0755) to modify permissions recursively or per-item.',
    ],
    screenshot: '/screenshots/control-panel/file-manager.png',
    screenshotAlt: 'File Manager with ZIP extract, compress, and permissions in VidexPulse Control Panel',
  },
  {
    id: 'ftp',
    label: 'FTP Users (vsftpd)',
    route: '/ftp',
    badge: 'Chrooted FTP',
    summary:
      'Create and manage chrooted vsftpd FTP accounts scoped to specific stack or website directories for FileZilla and FTP clients.',
    steps: [
      'Create an FTP user with a username, strong password, and chroot home directory (inside /var/lib/vxpanel/stacks or /var/www).',
      'Ensure TCP port 21 and passive port range 40000–40100 are allowed in your server firewall / cloud security group.',
    ],
    screenshot: '/screenshots/control-panel/ftp-account.png',
    screenshotAlt: 'FTP Users management in VidexPulse Control Panel',
  },
  {
    id: 'mail',
    label: 'Email & Webmail',
    route: '/mail',
    badge: 'Postfix + Dovecot + Roundcube',
    summary:
      'Full self-hosted email hosting with Postfix (SMTP/SMTPS/Submission), Dovecot (IMAP/POP3), and Roundcube Webmail—supporting both Debian/Ubuntu (apt-get) and AlmaLinux/RHEL (dnf).',
    steps: [
      'Click Install Mail Stack to install and configure Postfix, Dovecot, IPv4/IPv6-safe inet_protocols, Submission (587) & SMTPS (465), CrowdSec mail collections (crowdsecurity/linux, postfix, dovecot), and firewall rules.',
      'Create email accounts (user@domain.com) with strong passwords and quotas; mailbox ownership (vmail 5000:5000) and /etc/dovecot/users permissions (root:dovecot 640) are synced automatically.',
      'Issue and bind an automatic Let\'s Encrypt SSL certificate for mail.<domain> from the Mail SSL action so external mail clients and WordPress SMTP verify TLS cleanly.',
      'Click Deploy Roundcube Webmail to launch Roundcube with a persistent SQLite volume (vxpanel_roundcube_db) and auto-mapped HTTPS domain, then launch it anytime with the Open Webmail button.',
      'Follow the built-in External Integration Guide & DNS Records table (MX, SPF, DKIM, DMARC, SMTP 587/465, IMAP 993, POP3 995) to connect WordPress (WP Mail SMTP), Outlook, Apple Mail, or external web apps.',
    ],
    notes: 'Local Docker WordPress containers and Roundcube can send via Postfix port 587 without opening external ens3 mail ports. Open ports 25, 465, 587, 993, and 995 in your cloud firewall only if you receive external emails or connect external mail clients.',
  },
  {
    id: 'utilities-settings',
    label: 'Overview',
    group: 'Utilities and Settings',
    route: '/settings',
    badge: 'Control Hub',
    summary:
      'Unified 4-block hub grouping Server settings, Security, Utilities, Custom Brand, and Help and Support for fast navigation.',
    steps: [
      'Click Utilities & Settings in the left sidebar to open the 4-card overview grid or expand its sub-menus directly.',
    ],
    screenshot: '/screenshots/control-panel/utilities-settings.png',
    screenshotAlt: 'Utilities and Settings overview hub in VidexPulse Control Panel',
  },
  {
    id: 'server-status',
    label: 'Server Status',
    group: 'Utilities and Settings',
    route: '/settings/status',
    badge: 'Services',
    summary:
      'Monitor and control core systemd services (Caddy, Nginx, Docker, and CrowdSec) from a single status view.',
    steps: [
      'Start, stop, or restart any core system service and inspect live service status badges.',
    ],
    screenshot: '/screenshots/control-panel/server-status.png',
    screenshotAlt: 'Server Status view in VidexPulse Control Panel',
  },
  {
    id: 'system-storage',
    label: 'System & Storage',
    group: 'Utilities and Settings',
    route: '/settings/resources',
    badge: 'RAM & Disk',
    summary:
      'Inspect Docker container and top host process memory usage, per-stack disk statistics, and run one-click Disk Optimization.',
    steps: [
      'Review RAM and Swap consumption by container and host process.',
      'Check per-stack storage sizes and run Disk Optimization to clear all logs, prune unused Docker images/cache, or clean apt/dnf caches.',
    ],
    screenshot: '/screenshots/control-panel/system-storage-view.png',
    screenshotAlt: 'System Memory, Storage Statistics, and Disk Optimization in VidexPulse Control Panel',
  },
  {
    id: 'restart-server',
    label: 'Restart Server',
    group: 'Utilities and Settings',
    route: '/settings/restart',
    badge: 'Power Control',
    summary:
      'Gracefully reboot the host VPS operating system and all systemd/Docker services with confirmation.',
    steps: [
      'Review the reboot notice and click Restart Server Now to confirm a graceful OS reboot.',
    ],
    screenshot: '/screenshots/control-panel/restart-server.png',
    screenshotAlt: 'Restart Server confirmation page in VidexPulse Control Panel',
  },
  {
    id: 'stop-server',
    label: 'Stop Server',
    group: 'Utilities and Settings',
    route: '/settings/stop',
    badge: 'Power Control',
    summary:
      'Gracefully shut down (power off) the host VPS operating system with explicit confirmation.',
    steps: [
      'Use Stop Server Now only when you intend to power down the VPS (you will restart it from your cloud provider console).',
    ],
    screenshot: '/screenshots/control-panel/stopserver.png',
    screenshotAlt: 'Stop Server confirmation page in VidexPulse Control Panel',
  },
  {
    id: 'firewall',
    label: 'Firewall Rules',
    group: 'Utilities and Settings',
    route: '/settings/firewall',
    badge: 'UFW / Firewalld',
    summary:
      'Allow or deny TCP and UDP ports through UFW (Ubuntu) or Firewalld (AlmaLinux/RHEL) directly from the UI.',
    steps: [
      'Add allow or deny rules for ports (such as 80, 443, 21, or custom service ports) and inspect active firewall rules.',
    ],
    screenshot: '/screenshots/control-panel/firewall-configuration.png',
    screenshotAlt: 'Firewall Rules configuration in VidexPulse Control Panel',
  },
  {
    id: 'banned-ips',
    label: 'Banned IPs',
    group: 'Utilities and Settings',
    route: '/settings/banned',
    badge: 'CrowdSec IPS',
    summary:
      'Inspect IP addresses automatically blocked by CrowdSec IPS (full IP, origin, reason/scenario, and duration) or manually block/unban IPs. Also includes a toggle to disable or enable the legacy fail2ban-server service to save RAM.',
    steps: [
      'Review active CrowdSec ban decisions with full origin and duration details, and unban false-positive IP addresses in one click.',
      'Use the Legacy Fail2Ban Service card to disable fail2ban-server when using CrowdSec IPS as your primary intrusion prevention engine.',
    ],
    screenshot: '/screenshots/control-panel/ban-ipaddress.png',
    screenshotAlt: 'Banned IPs management in VidexPulse Control Panel',
  },
  {
    id: 'waf',
    label: 'Web Firewall (WAF)',
    group: 'Utilities and Settings',
    route: '/settings/waf',
    badge: 'Coraza + ModSecurity v3',
    summary:
      'Dual-engine OWASP Core Rule Set (CRS) v4 Web Application Firewall protecting BOTH Caddy-backed sites (via coraza-caddy/v2) and Nginx-backed sites (via ModSecurity v3) with zero double-scanning.',
    steps: [
      'For Caddy sites, click Install / Re-install Coraza (Caddy) to install the verified Caddy + coraza-caddy/v2 binary (embedded OWASP CRS v4, automatic backup & rollback, and cap_net_bind_service preserved).',
      'For Nginx sites, click Install ModSecurity + OWASP CRS (supports Debian/Ubuntu apt-get and AlmaLinux/RHEL dnf with automatic ModSecurity-nginx dynamic module build fallback).',
      'Configure each website under Websites & Proxy → WAF: start in Detection Only with the matching Application Profile (Generic, WordPress, or SPA + JSON API), review events, and click + Exclude for any false positives (e.g. rule 933120 on /wp-admin/ or /management/wp-admin/) before enabling Blocking mode.',
      'Monitor live events in Recent WAF Events (sorted newest-first, 20 entries per page, with domain/action filters and a Clear Logs dropdown for 1d/7d/30d/All). Background sync runs every 60 seconds with copytruncate logrotate rules for both engines.',
    ],
    notes: 'Keep your control panel domain itself in Detection Only or Off—File Manager paths and admin APIs legitimately trigger rules like 930120. Use the optional copyable dnf versionlock / apt-mark hold commands shown in the UI if you want OS upgrades to leave your Coraza-enabled Caddy binary pinned.',
  },
  {
    id: 'security-shield',
    label: 'Security Shield',
    group: 'Utilities and Settings',
    route: '/settings/shield',
    badge: 'SSH Hardening',
    summary:
      'Audit SSH posture and harden root login and password authentication settings.',
    steps: [
      'Inspect SSH configuration status and apply recommended SSH hardening policies.',
    ],
    screenshot: '/screenshots/control-panel/security-shield.png',
    screenshotAlt: 'Security Shield SSH hardening in VidexPulse Control Panel',
  },
  {
    id: 'scanner',
    label: 'Vuln Scanner (Trivy)',
    group: 'Utilities and Settings',
    route: '/scanner',
    badge: 'CVE & OS Audit',
    summary:
      'Audit pending OS package updates (apt/dnf), SSH/firewall posture, and container CVEs asynchronously using Trivy.',
    steps: [
      'Click Run Security & Update Scan to inspect findings in the background while navigating freely.',
      'To patch container CVEs, pull the latest image tag and restart the stack.',
    ],
    screenshot: '/screenshots/control-panel/vulnr-scanner.png',
    screenshotAlt: 'Vulnerability and Trivy CVE Scanner in VidexPulse Control Panel',
  },
  {
    id: 'webserver-php',
    label: 'Web Server & PHP',
    group: 'Utilities and Settings',
    route: '/settings/webserver',
    badge: 'Nginx / Apache / PHP',
    summary:
      'Configure global Nginx, Apache, and PHP-FPM limits (client_max_body_size, keepalive timeout, gzip, upload_max_filesize, memory_limit).',
    steps: [
      'Adjust upload size, memory limit, or execution time and click Apply & Reload Web Server.',
    ],
    screenshot: '/screenshots/control-panel/webserver-phpsettings.png',
    screenshotAlt: 'Global Web Server and PHP Settings in VidexPulse Control Panel',
  },
  {
    id: 'ssl',
    label: 'SSL Monitor',
    group: 'Utilities and Settings',
    route: '/ssl',
    badge: 'TLS & Custom Certs',
    summary:
      'Monitor Caddy Auto-SSL certificate expiration dates or upload custom SSL certificates (.crt and .key) for any domain.',
    steps: [
      'Inspect active certificate expiration dates across all configured domains or upload a commercial/Origin PEM certificate.',
    ],
    screenshot: '/screenshots/control-panel/ssl-tls-cert.png',
    screenshotAlt: 'SSL Monitor and custom certificate upload in VidexPulse Control Panel',
  },
  {
    id: 'cron',
    label: 'Cron Jobs',
    group: 'Utilities and Settings',
    route: '/cron',
    badge: 'Scheduler',
    summary:
      'Create, edit, enable/disable, run-now, and delete scheduled Linux cron jobs synced to /etc/cron.d/vxpanel-managed.',
    steps: [
      'Pick a schedule preset or enter a 5-field cron expression, specify the shell command, and click Add Cron Job.',
      'Use Run Now to test a job immediately and inspect its captured output.',
    ],
    screenshot: '/screenshots/control-panel/cron-jobs.png',
    screenshotAlt: 'Scheduled Cron Jobs manager in VidexPulse Control Panel',
  },
  {
    id: 'events',
    label: 'Events & n8n',
    group: 'Utilities and Settings',
    route: '/events',
    badge: 'SSE & Webhooks',
    summary:
      'Stream real-time server events, inspect full JSON payloads via More Details, clear event logs, and forward signed webhooks to n8n.',
    steps: [
      'Register an n8n webhook URL to automate Slack/Telegram/email notifications whenever server events occur.',
      'Click More Details on any event row to view and copy the full JSON payload, or Clear All Events to empty the log.',
    ],
    screenshot: '/screenshots/control-panel/event-bus-n8n.png',
    screenshotAlt: 'Events and n8n webhook integration in VidexPulse Control Panel',
  },
  {
    id: 'backups',
    label: 'Backups',
    group: 'Utilities and Settings',
    route: '/backups',
    badge: 'AES-256-GCM S3',
    summary:
      'Configure automated encrypted backups of panel databases, site configs, and stack volumes to any S3-compatible bucket.',
    steps: [
      'Enter your S3 endpoint, bucket, access keys, and encryption passphrase, then enable the schedule or trigger a manual backup.',
    ],
    screenshot: '/screenshots/control-panel/backups.png',
    screenshotAlt: 'Encrypted S3 Backups configuration in VidexPulse Control Panel',
  },
  {
    id: 'self-upgrade',
    label: 'Self Upgrade Notification',
    group: 'Utilities and Settings',
    route: '/settings/upgrade',
    badge: '1-Click Update',
    summary:
      'Check for new VidexPulse Control Panel releases on videxpulse.com and upgrade in one click with SHA-256 verification.',
    steps: [
      'When a new version is available, a NEW badge appears on both the top-bar notification bell and Self Upgrade Notification.',
      'Click Upgrade to download, verify SHA-256, replace the binary, and restart vxpanel.service automatically.',
    ],
    screenshot: '/screenshots/control-panel/self-upgrade.png',
    screenshotAlt: 'Self Upgrade Notification and 1-click updater in VidexPulse Control Panel',
  },
  {
    id: 'custom-brand',
    label: 'Custom Brand',
    group: 'Utilities and Settings',
    route: '/settings/brand',
    badge: 'White Label',
    summary:
      'Upload a custom logo and favicon, set a custom panel title, and customize the login screen background color with an enable/disable toggle.',
    steps: [
      'Enable Custom Branding, upload your logo and favicon, set your title and login background color, and click Save Branding.',
      'Disable Custom Branding or remove assets anytime to revert to the default VidexPulse look.',
    ],
    screenshot: '/screenshots/control-panel/custom-brand.png',
    screenshotAlt: 'Custom Brand configuration in VidexPulse Control Panel',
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
    screenshot: '/screenshots/control-panel/browser-terminal.png',
    screenshotAlt: 'Browser Terminal and VidexPulse AI-Pilot in VidexPulse Control Panel',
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
];

function iconFor(id: string) {
  switch (id) {
    case 'sites':
      return <Globe className="w-4 h-4" />;
    case 'stacks-overview':
    case 'stacks-custom':
    case 'stacks-wordpress':
    case 'stacks-n8n':
    case 'stacks-ollama':
    case 'stacks-qdrant':
      return <Layers className="w-4 h-4" />;
    case 'native-apps':
      return <Code2 className="w-4 h-4" />;
    case 'databases':
      return <Database className="w-4 h-4" />;
    case 'files':
      return <FolderOpen className="w-4 h-4" />;
    case 'ftp':
      return <UserPlus className="w-4 h-4" />;
    case 'mail':
      return <Mail className="w-4 h-4" />;
    case 'waf':
      return <Shield className="w-4 h-4" />;
    case 'utilities-settings':
      return <Settings className="w-4 h-4" />;
    case 'server-status':
      return <Server className="w-4 h-4" />;
    case 'system-storage':
      return <HardDrive className="w-4 h-4" />;
    case 'restart-server':
      return <RotateCw className="w-4 h-4" />;
    case 'stop-server':
      return <Power className="w-4 h-4" />;
    case 'firewall':
      return <Flame className="w-4 h-4" />;
    case 'banned-ips':
      return <Ban className="w-4 h-4" />;
    case 'security-shield':
      return <ShieldCheck className="w-4 h-4" />;
    case 'scanner':
      return <ScanSearch className="w-4 h-4" />;
    case 'webserver-php':
      return <ServerCog className="w-4 h-4" />;
    case 'ssl':
      return <Lock className="w-4 h-4" />;
    case 'cron':
      return <Clock className="w-4 h-4" />;
    case 'events':
      return <Activity className="w-4 h-4" />;
    case 'backups':
      return <HardDriveUpload className="w-4 h-4" />;
    case 'self-upgrade':
      return <ArrowUpCircle className="w-4 h-4" />;
    case 'custom-brand':
      return <Palette className="w-4 h-4" />;
    case 'visitors':
      return <Eye className="w-4 h-4" />;
    case 'users-profile':
      return <Users className="w-4 h-4" />;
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
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <a
            href="https://github.com/muraliwebworld/videxpulse-hosting-control-panel"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-300 hover:text-white hover:underline"
          >
            GitHub Repo ↗
          </a>
          <span className="text-slate-600">•</span>
          <a
            href="https://github.com/muraliwebworld/videxpulse-hosting-control-panel/releases"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-400 hover:text-emerald-300 hover:underline"
          >
            Releases ↗
          </a>
          <span className="text-slate-600">•</span>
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
          {DOC_SECTIONS.map((sec, idx) => {
            const prevGroup = idx > 0 ? DOC_SECTIONS[idx - 1].group : undefined;
            const showGroupHeader = sec.group && sec.group !== prevGroup;
            return (
              <React.Fragment key={sec.id}>
                {showGroupHeader && (
                  <div className="pt-3 pb-1 px-3 text-[11px] font-bold uppercase tracking-wider text-indigo-400 border-t border-slate-800/80 mt-2">
                    {sec.group}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => selectSection(sec.id)}
                  className={`w-full flex items-center gap-2.5 py-2 rounded-lg text-xs font-medium text-left transition ${
                    sec.group ? 'pl-5 pr-3' : 'px-3'
                  } ${
                    activeId === sec.id
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  {iconFor(sec.id)}
                  <span className="truncate">{sec.label}</span>
                </button>
              </React.Fragment>
            );
          })}
        </aside>

        <main className="flex-1 p-6 sm:p-8 space-y-6">
          {DOC_SECTIONS.map((sec, idx) => {
            const prevGroup = idx > 0 ? DOC_SECTIONS[idx - 1].group : undefined;
            const showGroupHeader = sec.group && sec.group !== prevGroup;
            return (
              <React.Fragment key={sec.id}>
                {showGroupHeader && (
                  <div className="pt-2 pb-1 border-b border-slate-800">
                    <h2 className="text-base font-bold text-indigo-300 tracking-wide">
                      {sec.group}
                    </h2>
                  </div>
                )}
                <section
                  id={`doc-${sec.id}`}
                  onMouseEnter={() => setActiveId(sec.id)}
                  className={`rounded-2xl border p-6 space-y-3 transition ${
                    activeId === sec.id
                      ? 'bg-slate-900/90 border-indigo-500/40'
                      : 'bg-slate-900/50 border-slate-800'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <span className="text-indigo-400">{iconFor(sec.id)}</span>
                      <span>
                        {sec.group && sec.label === 'Overview'
                          ? `${sec.group} — Overview`
                          : sec.label}
                      </span>
                    </h3>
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

                  {sec.screenshot && (
                    <div className="pt-2">
                      <div className="rounded-xl overflow-hidden bg-transparent">
                        <ZoomableScreenshot
                          src={sec.screenshot}
                          alt={sec.screenshotAlt || sec.label}
                          priority={sec.id === 'sites'}
                        />
                      </div>
                    </div>
                  )}
                </section>
              </React.Fragment>
            );
          })}
        </main>
      </div>
    </div>
  );
}
