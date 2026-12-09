import React from 'react';
import Link from 'next/link';
import { Code2, ExternalLink, ShieldCheck, Terminal } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'VidexPulse Web Push SDK — Browser & Next.js Integration Guide',
  description:
    'Official JavaScript and Next.js Web Push SDK for VidexPulse Cloud. Install via npm, auto-configure Service Workers with videxpulse-sw-init, and register VAPID push subscriptions securely.',
  keywords: [
    'VidexPulse Web SDK',
    'Web Push JavaScript SDK',
    'Next.js Web Push Notifications',
    'VAPID Service Worker SDK',
    'videxpulse-sw-init',
  ],
  path: '/products/sdks/web',
});

export default function WebSDKPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-10">
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
          <Code2 className="w-3.5 h-3.5" />
          <span>Browser JavaScript &amp; Next.js SDK • VidexPulse Cloud</span>
        </span>
        <h1 className="text-3xl font-extrabold text-white">VidexPulse Web Push SDK</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          A browser-first JavaScript SDK for requesting notification permissions, registering or refreshing VAPID Web Push subscriptions, and publishing notifications using short-lived tokens from{' '}
          <a href="https://videxpulse.cloud" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">
            VidexPulse Cloud
          </a>.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="https://github.com/muraliwebworld/videxpulse-push-notification-web-sdk"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
          >
            <span>GitHub Repository</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <Link href="/products/sdks" className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200">
            All SDKs &amp; Demos
          </Link>
          <Link href="/products/videxpulse-cloud" className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200">
            VidexPulse Cloud Overview
          </Link>
        </div>
      </div>

      {/* Installation */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Terminal className="w-5 h-5 text-indigo-400" />
          <span>1. Installation from GitHub</span>
        </h2>
        <p className="text-xs text-slate-400 leading-relaxed">
          Install the Web Push SDK directly from the public GitHub repository, or use the HTTPS tarball URL in Docker/Alpine environments without <code className="text-slate-200">git</code>:
        </p>
        <pre className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-indigo-300 overflow-x-auto">
{`npm install git+https://github.com/muraliwebworld/videxpulse-push-notification-web-sdk.git

# Or via HTTPS tarball (recommended for Docker / Alpine):
npm install https://github.com/muraliwebworld/videxpulse-push-notification-web-sdk/archive/refs/heads/main.tar.gz`}
        </pre>
      </section>

      {/* Automatic Setup & Next.js */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">2. Zero-Config Service Worker &amp; Next.js Setup</h2>
        <p className="text-xs text-slate-400 leading-relaxed">
          During installation, the package automatically runs <code className="text-indigo-300">videxpulse-sw-init</code> to detect your public directory (<code className="text-slate-200">public/</code>, <code className="text-slate-200">static/</code>, <code className="text-slate-200">www/</code>) and create or update <code className="text-slate-200">push-sw.js</code> / <code className="text-slate-200">sw.js</code>.
        </p>
        <ul className="list-disc pl-5 text-xs text-slate-300 space-y-1.5 leading-relaxed">
          <li>
            <strong>Next.js App Router:</strong> Automatically scaffolds <code className="text-slate-200">api/videxpulse/token/route.ts</code> and <code className="text-slate-200">components/VidexpulsePushInit.tsx</code>, and wires <code className="text-slate-200">&lt;VidexpulsePushInit /&gt;</code> into <code className="text-slate-200">layout.tsx</code>.
          </li>
          <li>
            <strong>Required Environment Variables:</strong> Set <code className="text-indigo-300">VIDEXPULSE_URL</code> (e.g. <code className="text-slate-200">https://videxpulse.cloud</code>), <code className="text-indigo-300">VIDEXPULSE_APP_ID</code>, <code className="text-indigo-300">VIDEXPULSE_API_KEY</code>, and <code className="text-indigo-300">VIDEXPULSE_SECRET_KEY</code>.
          </li>
          <li>
            <strong>Manual Re-run:</strong> Run <code className="text-slate-200">npx videxpulse-sw-init</code> or target a custom file with <code className="text-slate-200">npx videxpulse-sw-init --target custom-sw.js</code>.
          </li>
        </ul>
      </section>

      {/* Recommended Initialization */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">3. JavaScript SDK Initialization</h2>
        <p className="text-xs text-slate-400 leading-relaxed">
          For custom web apps, initialize <code className="text-indigo-300">createVidexpulseWebSdk</code> with a server-backed <code className="text-slate-200">publishTokenProvider</code>. If omitted, the SDK automatically fetches the VAPID public key from <code className="text-slate-200">/api/sdk/config</code>.
        </p>
        <pre className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-emerald-300 overflow-x-auto">
{`import { createVidexpulseWebSdk } from 'videxpulse-push-notification-web-sdk';

const sdk = createVidexpulseWebSdk({
  baseUrl: 'https://videxpulse.cloud',
  appId: 'app_your_app_id',
  serviceWorkerUrl: '/push-sw.js',
  publishTokenProvider: async () => {
    const response = await fetch('/api/videxpulse/token');
    const payload = await response.json();
    return payload.publishToken;
  },
});

await sdk.initialize();
await sdk.registerDevice({ userId: 'user_123' });`}
        </pre>
      </section>

      {/* Security Contract */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span>4. Security Contract &amp; Capabilities</span>
        </h2>
        <ul className="list-disc pl-5 text-xs text-slate-300 space-y-1.5 leading-relaxed">
          <li>Short-lived <code className="text-slate-200">publishToken</code> credentials authorize register, refresh, unsubscribe, and publish operations and expire after <strong>120 minutes</strong>.</li>
          <li>Token minting happens exclusively server-side via <code className="text-slate-200">POST /api/apps/:id/sdk-token</code>—never expose <code className="text-slate-200">VIDEXPULSE_SECRET_KEY</code> in browser code.</li>
          <li>Supports permission prompts, subscription lifecycle management, and clean browser unsubscription while keeping topic APIs out of the client web surface.</li>
        </ul>
      </section>
    </div>
  );
}
