'use client';

import React, { useState } from 'react';
import { Check, Copy, Download, ShieldCheck, Terminal } from 'lucide-react';
import type { SessionUser } from '@/lib/auth';

interface BuildInfo {
  version: string;
  filename: string;
  size_bytes: number;
  sha256: string;
}

export function ControlPanelDownloadButton({
  latestBuild,
}: {
  initialUser?: SessionUser | null;
  latestBuild: BuildInfo | null;
}) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [withNginx, setWithNginx] = useState(true);

  const installCmd = withNginx
    ? 'curl -fsSL https://www.videxpulse.com/install-scripts/install.sh -o install.sh && sudo bash install.sh --with-nginx'
    : 'curl -fsSL https://www.videxpulse.com/install-scripts/install.sh -o install.sh && sudo bash install.sh';

  const checksumCmd = latestBuild
    ? `curl -fsSL https://www.videxpulse.com/api/builds/latest/download -o vxpanel && echo "${latestBuild.sha256}  vxpanel" | sha256sum -c -`
    : 'curl -fsSL https://www.videxpulse.com/api/builds/latest/download -o vxpanel && curl -fsSL https://www.videxpulse.com/api/builds/latest/checksum | sha256sum -c -';

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Terminal className="w-4 h-4 text-indigo-400" />
          <span>One-Line VPS Installation Command (No Login Required)</span>
        </div>
        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={withNginx}
            onChange={(e) => setWithNginx(e.target.checked)}
            className="rounded border-slate-700 bg-slate-950 text-indigo-600"
          />
          <span>Include Nginx (--with-nginx)</span>
        </label>
      </div>

      {/* Primary Install Command */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between gap-3">
        <code className="text-xs sm:text-sm font-mono text-emerald-300 overflow-x-auto whitespace-nowrap">
          {installCmd}
        </code>
        <button
          type="button"
          onClick={() => copyText('install', installCmd)}
          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
        >
          {copiedKey === 'install' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedKey === 'install' ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* Binary + SHA256 Checksum Command */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Direct Binary Download with SHA-256 Checksum Verification</span>
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-3">
          <code className="text-[11px] font-mono text-indigo-300 overflow-x-auto whitespace-nowrap">
            {checksumCmd}
          </code>
          <button
            type="button"
            onClick={() => copyText('checksum', checksumCmd)}
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-slate-200"
          >
            {copiedKey === 'checksum' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copiedKey === 'checksum' ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Direct Download Links & Build Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="/api/builds/latest/bundle"
            download
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            <span>
              {latestBuild
                ? `Download Binary + install.sh (.zip ${latestBuild.version})`
                : 'Download Binary + install.sh (.zip)'}
            </span>
          </a>
          <a
            href="/install-scripts/install.sh"
            download="install.sh"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>install.sh</span>
          </a>
          <a
            href="/api/builds/latest/checksum"
            className="text-indigo-400 hover:underline font-mono text-[11px]"
          >
            SHA-256 Checksum
          </a>
        </div>

        {latestBuild && (
          <div className="text-[11px] font-mono text-slate-400">
            {latestBuild.filename} • {(latestBuild.size_bytes / (1024 * 1024)).toFixed(2)} MB • SHA256:{' '}
            <span className="text-indigo-300">{latestBuild.sha256.slice(0, 16)}…</span>
          </div>
        )}
      </div>
    </div>
  );
}
