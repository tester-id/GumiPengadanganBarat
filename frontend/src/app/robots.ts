import type { MetadataRoute } from 'next';
import { SITE_ORIGIN } from '@/lib/data/mappers';

/**
 * The admin portal and the write endpoints have no business in a search index.
 * `/admin` is already behind auth (see src/middleware.ts) - this simply stops
 * crawlers from spending the village's Supabase quota discovering that.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin/', '/api/'] }],
    sitemap: `${SITE_ORIGIN}/sitemap.xml`,
    host: SITE_ORIGIN,
  };
}
