import { permanentRedirect } from 'next/navigation';

/**
 * Legacy alias for the heritage detail page.
 *
 * ARCHITECTURE.md section E names `/histories/[slug]` as the canonical portal
 * route, but QR plaques and links minted earlier point at
 * `/wisata-sejarah/[slug]`. A 308 keeps every one of those working and tells
 * search engines which URL is authoritative, instead of leaving two pages with
 * identical content competing with each other.
 */
export default function LegacyHeritageRoute({ params }: { params: { slug: string } }) {
  permanentRedirect(`/histories/${params.slug}`);
}
