import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, MessageSquare } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { isRegistrationEnabled } from '@/lib/db';
import {
  getForumTopicBySlug,
  listActiveForumTopics,
  listForumPosts,
} from '@/lib/community-queries';
import { buildMetadata } from '@/lib/seo';
import { CommunityForumClient } from '@/components/CommunityForumClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = getForumTopicBySlug(slug);
  if (!topic) {
    return buildMetadata({
      title: 'Topic Not Found — VidexPulse Community',
      description: 'Requested community forum topic could not be found.',
      keywords: ['VidexPulse Community', 'Forum'],
      path: `/community/topics/${slug}`,
    });
  }
  return buildMetadata({
    title: `${topic.name} — VidexPulse Community Forum`,
    description:
      topic.description || `Join discussions about ${topic.name} in the VidexPulse Community Forum.`,
    keywords: [topic.name, 'VidexPulse Forum', 'VidexPulse Community'],
    path: `/community/topics/${topic.slug}`,
  });
}

export default async function CommunityTopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = getForumTopicBySlug(slug);
  if (!topic) {
    notFound();
  }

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
  const posts = listForumPosts({
    topicSlug: topic.slug,
    currentUserId: user?.id ?? null,
    limit: 60,
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <div className="space-y-3">
        <Link
          href="/community"
          className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Forum Activity</span>
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Forum Topic</span>
          </span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">{topic.name}</h1>
        {topic.description && (
          <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">{topic.description}</p>
        )}
      </div>

      <CommunityForumClient
        initialUser={user}
        registrationEnabled={isRegistrationEnabled()}
        topics={topics}
        initialPosts={posts}
        activeTopicSlug={topic.slug}
      />
    </div>
  );
}
