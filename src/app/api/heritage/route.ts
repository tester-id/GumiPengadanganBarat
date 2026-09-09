import { NextResponse } from 'next/server';
import {
  authedSupabase,
  jsonError,
  readJsonBody,
  requireUser,
  toErrorResponse,
} from '@/lib/api';
import { getHeritageTrail } from '@/lib/data/queries';
import { parseHeritageInput } from '@/lib/validation';

/**
 * `/api/heritage` - situs wisata sejarah & religi.
 *
 * Writes are additionally restricted to ADMIN profiles by the
 * `heritage_write_admin` RLS policy: the narrative is curated by the pemangku
 * adat, so a signed-in seller must not be able to rewrite it.
 */

export const revalidate = 300;

export async function GET() {
  const sites = await getHeritageTrail();
  return NextResponse.json(
    { data: sites, count: sites.length },
    { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } }
  );
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const payload = parseHeritageInput(parsed.body);

    const { data, error } = await authedSupabase()
      .from('heritage_sites')
      .insert([payload])
      .select('id,slug,name,subcategory,status,order_in_trail,latitude,longitude,address,short_desc,full_narrative,google_maps_url,image_url,gallery_images,video_url')
      .single();

    if (error) throw error;
    if (!data) return jsonError('Gagal menyimpan situs sejarah.', 500);

    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error, 'Gagal menyimpan situs sejarah.');
  }
}
