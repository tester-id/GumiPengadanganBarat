import { NextResponse } from 'next/server';
import {
  authedSupabase,
  jsonError,
  readJsonBody,
  requireUser,
  requireUuidParam,
  toErrorResponse,
} from '@/lib/api';
import { parseHeritageInput } from '@/lib/validation';

/**
 * `/api/heritage/[id]` - full-replacement update and delete, ADMIN only.
 *
 * PUT re-validates the whole payload so the publication rule in
 * `parseHeritageInput` (a PUBLISHED site needs a real narrative, not a stub)
 * is checked against the complete row.
 *
 * The `heritage_write_admin` policy is the authorisation boundary; a signed-in
 * seller hitting this endpoint affects zero rows and gets a 404.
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
    const payload = parseHeritageInput(parsed.body);

    const { data, error } = await authedSupabase()
      .from('heritage_sites')
      .update(payload)
      .eq('id', idCheck.id)
      .select('id,slug,name,subcategory,status,order_in_trail,latitude,longitude,address,short_desc,full_narrative,google_maps_url,image_url,gallery_images,video_url')
      .maybeSingle();

    if (error) throw error;
    if (!data) return jsonError('Situs sejarah tidak ditemukan atau Anda bukan admin desa.', 404);

    return NextResponse.json({ data });
  } catch (error) {
    return toErrorResponse(error, 'Gagal memperbarui situs sejarah.');
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const idCheck = requireUuidParam(params.id);
  if (!idCheck.ok) return idCheck.response;

  try {
    const { data, error } = await authedSupabase()
      .from('heritage_sites')
      .delete()
      .eq('id', idCheck.id)
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!data) return jsonError('Situs sejarah tidak ditemukan atau Anda bukan admin desa.', 404);

    return NextResponse.json({ data: { id: data.id } });
  } catch (error) {
    return toErrorResponse(error, 'Gagal menghapus situs sejarah.');
  }
}
