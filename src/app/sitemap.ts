import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    '',
    '/products/control-panel',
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
    '/support',
    '/about',
    '/privacy-policy',
    '/terms-and-conditions',
  ];

  const now = new Date();
  return routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: now,
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' ? 1.0 : route.startsWith('/products/') ? 0.9 : 0.6,
  }));
}
