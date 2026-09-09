import { NextResponse } from 'next/server';
import {
  authedSupabase,
  jsonError,
  readJsonBody,
  requireUser,
  toErrorResponse,
} from '@/lib/api';
import { getPublishedCommodities } from '@/lib/data/queries';
import { parseCommodityInput } from '@/lib/validation';

/**
 * `/api/commodities`
 *
 * GET  - published UMKM only, cacheable, anonymous.
 * POST - authenticated + validated. Previously this handler took whatever JSON
 *        arrived and wrote it straight to the table with Prisma: no session
 *        check at all, so anyone who found the URL could add map pins with
 *        arbitrary coordinates and phone numbers.
 */

/**
 * The GET handler reads no cookies and no request data, so Next can cache it.
 * `revalidate` is intentionally not `force-static`: that would also constrain
 * the POST handler in the same module.
 */
export const revalidate = 300;

export async function GET() {
  const commodities = await getPublishedCommodities();
  return NextResponse.json(
    { data: commodities, count: commodities.length },
    { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } }
  );
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const payload = parseCommodityInput(parsed.body);

    const { data, error } = await authedSupabase()
      .from('umkm_commodities')
      // Stamping the creator server-side is what makes the RLS ownership
      // policies meaningful; a client-supplied `owner_id` would be trivially
      // forgeable and is deliberately ignored by parseCommodityInput.
      .insert([{ ...payload, owner_id: auth.user.id }])
      .select(
        'id,slug,name,category,status,owner_name,phone_number,latitude,longitude,description,address,gallery_images,video_url,social_links,established_year,operating_hours,google_maps_url'
      )
      .single();

    if (error) throw error;
    if (!data) return jsonError('Gagal menyimpan data komoditas.', 500);

    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error, 'Gagal menyimpan data komoditas.');
  }
}
