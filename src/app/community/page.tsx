import React from 'react';
import { MessageSquare } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { isRegistrationEnabled } from '@/lib/db';
import { listActiveForumTopics, listForumPosts } from '@/lib/community-queries';
import { buildMetadata } from '@/lib/seo';
import { CommunityForumClient } from '@/components/CommunityForumClient';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'Community Forum — VidexPulse',
  description:
    'Join the VidexPulse Community Forum to discuss AI Web Hosting Control Panel, VidexPulse Cloud Push & PWA, Android/iOS SDKs, WordPress plugins, and Expense Tracker.',
  keywords: [
    'VidexPulse Community Forum',
    'AI Control Panel Community',
    'VidexPulse Cloud Discussions',
    'Push Notification Developer Forum',
  ],
  path: '/community',
});

export default async function CommunityPage() {
  const rawUser = await getCurrentUser();
  const user = rawUser
    ? {
        id: Number(rawUser.id),
        name: String(rawUser.name),
        email: String(rawUser.email),
        role: (rawUser.role === 'admin' ? 'admin' : 'user') as 'admin' | 'user',
      }
    : null;
  const topics = listActiveForumTopics();
  const posts = listForumPosts({ currentUserId: user?.id ?? null, limit: 60 });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Community Activity &amp; Product Discussions</span>
        </span>
        <h1 className="text-3xl font-extrabold text-white">VidexPulse Community Forum</h1>
        <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
          Discuss VidexPulse products, share deployment tips, ask questions, and connect with other developers and hosting administrators.
        </p>
      </div>

      <CommunityForumClient
        initialUser={user}
        registrationEnabled={isRegistrationEnabled()}
        topics={topics}
        initialPosts={posts}
      />
    </div>
  );
}
