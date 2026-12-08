import type { Metadata } from 'next';

export const SITE_URL = (process.env.SITE_URL || 'https://videxpulse.com').replace(/\/+$/, '');

export function buildMetadata(opts: {
  title: string;
  description: string;
  keywords: string[];
  path: string;
}): Metadata {
  const canonical = `${SITE_URL}${opts.path}`;
  return {
    title: opts.title,
    description: opts.description,
    keywords: opts.keywords,
    alternates: { canonical },
    openGraph: {
      title: opts.title,
      description: opts.description,
      url: canonical,
      siteName: 'VidexPulse',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: opts.title,
      description: opts.description,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}
