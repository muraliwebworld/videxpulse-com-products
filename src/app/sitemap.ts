import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';
import { listActiveForumTopics } from '@/lib/community-queries';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    '',
    '/products/control-panel',
    '/products/control-panel/docs',
    '/products/videxpulse-cloud',
    '/products/expense-tracker',
    '/products/sdks',
    '/products/sdks/web',
    '/products/sdks/android',
    '/products/sdks/ios',
    '/products/demos/android',
    '/products/demos/ios',
    '/products/plugins/videxpulse-push-pwa',
    '/products/plugins/push-notification-buddypress',
    '/community',
    '/support',
    '/about',
    '/privacy-policy',
    '/terms-and-conditions',
  ];

  let topicRoutes: string[] = [];
  try {
    topicRoutes = listActiveForumTopics().map((t) => `/community/topics/${t.slug}`);
  } catch {
    topicRoutes = [];
  }

  const allRoutes = [...routes, ...topicRoutes];
  const now = new Date();
  return allRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: now,
    changeFrequency: route === '' || route.startsWith('/community') ? 'daily' : 'monthly',
    priority: route === '' ? 1.0 : route.startsWith('/products/') ? 0.9 : route.startsWith('/community') ? 0.8 : 0.6,
  }));
}
