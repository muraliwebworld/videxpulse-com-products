import React from 'react';
import { Blocks, ExternalLink } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'Push Notification for Post and BuddyPress — WordPress.org Plugin',
  description:
    'Official WordPress.org plugin for sending instant push notifications on new WordPress posts and BuddyPress community activity.',
  keywords: [
    'Push Notification for Post and BuddyPress',
    'BuddyPress Push Notifications',
    'WordPress.org Push Plugin',
  ],
  path: '/products/plugins/push-notification-buddypress',
});

export default function BuddyPressPluginPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-10">
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
          <Blocks className="w-3.5 h-3.5" />
          <span>Published on WordPress.org</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          Push Notification for Post and BuddyPress
        </h1>
        <p className="text-base text-slate-400 leading-relaxed">
          Engage your WordPress readers and BuddyPress community members with instant push notifications whenever new posts are published or BuddyPress social activities occur.
        </p>
        <a
          href="https://wordpress.org/plugins/push-notification-for-post-and-buddypress/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold text-white transition"
        >
          <span>View on WordPress.org</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
