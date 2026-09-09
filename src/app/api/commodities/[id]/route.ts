import { NextResponse } from 'next/server';
import {
  authedSupabase,
  jsonError,
  readJsonBody,
  requireUser,
  requireUuidParam,
  toErrorResponse,
} from '@/lib/api';
import { parseCommodityInput } from '@/lib/validation';

/**
 * `/api/commodities/[id]` - full-replacement update and delete.
 *
 * PUT re-validates the whole payload rather than merging a partial patch: a
 * merge would let a caller flip `status` to PUBLISHED without the address check
 * in `parseCommodityInput` ever seeing the address already stored on the row.
 *
 * Neither handler needs an ownership check in application code - the
 * `umkm_update_owner` / `umkm_delete_admin` policies scope the statement to
 * rows the caller owns, so a mismatched id simply affects zero rows (reported
 * here as 404) instead of touching someone else's shop.
 */

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: { id: string };
}

export async function PUT(request: Request, { params }: RouteContext) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const idCheck = requireUuidParam(params.id);
  if (!idCheck.ok) return idCheck.response;

  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const payload = parseCommodityInput(parsed.body);

    const { data, error } = await authedSupabase()
      .from('umkm_commodities')
      .update(payload)
      .eq('id', idCheck.id)
      .select(
        'id,slug,name,category,status,owner_name,phone_number,latitude,longitude,description,address,gallery_images,video_url,social_links,established_year,operating_hours,google_maps_url'
      )
      .maybeSingle();

    if (error) throw error;
    if (!data) return jsonError('UMKM tidak ditemukan atau bukan milik Anda.', 404);

    return NextResponse.json({ data });
  } catch (error) {
    return toErrorResponse(error, 'Gagal memperbarui data komoditas.');
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const idCheck = requireUuidParam(params.id);
  if (!idCheck.ok) return idCheck.response;

  try {
    const { data, error } = await authedSupabase()
      .from('umkm_commodities')
      .delete()
      .eq('id', idCheck.id)
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!data) return jsonError('UMKM tidak ditemukan atau bukan milik Anda.', 404);

    // Products cascade via the FK in schema.sql, so no second statement is needed.
    return NextResponse.json({ data: { id: data.id } });
  } catch (error) {
    return toErrorResponse(error, 'Gagal menghapus data komoditas.');
  }
}
