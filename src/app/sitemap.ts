import type { MetadataRoute } from 'next';
import { SITE_ORIGIN } from '@/lib/data/mappers';
import { getCommoditySlugs, getHeritageSlugs } from '@/lib/data/queries';
import { REVALIDATE_SECONDS } from '@/lib/supabase/public';

/**
 * Sitemap for the public portal.
 *
 * Only PUBLISHED rows appear, because `getCommoditySlugs` / `getHeritageSlugs`
 * query through the anon role. Submitting drafts to a search engine would leak
 * work-in-progress records that the pages themselves 404 on.
 */
export const revalidate = REVALIDATE_SECONDS;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [commoditySlugs, heritageSlugs] = await Promise.all([
    getCommoditySlugs(),
    getHeritageSlugs(),
  ]);

  // `new Date()` at module scope would freeze at build time; inside the handler
  // it reflects the last revalidation instead.
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_ORIGIN}/`, lastModified, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_ORIGIN}/katalog`, lastModified, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_ORIGIN}/wisata-sejarah`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
  ];

  return [
    ...staticRoutes,
    ...commoditySlugs.map((slug) => ({
      url: `${SITE_ORIGIN}/umkm/${slug}`,
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...heritageSlugs.map((slug) => ({
      url: `${SITE_ORIGIN}/histories/${slug}`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];
}
