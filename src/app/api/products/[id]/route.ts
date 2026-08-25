import { NextResponse } from 'next/server';
import {
  authedSupabase,
  jsonError,
  readJsonBody,
  requireUser,
  requireUuidParam,
  toErrorResponse,
} from '@/lib/api';
import { parseProductInput } from '@/lib/validation';

/**
 * `/api/products/[id]` - full-replacement update and delete.
 *
 * PUT re-validates the whole payload rather than merging a partial patch, so
 * the "a PUBLISHED product must have a price above zero" rule in
 * `parseProductInput` is evaluated against the complete row every time.
 *
 * Ownership is enforced by the `products_update_owner` / `products_delete_owner`
 * policies, which walk up to the parent UMKM: a mismatch affects zero rows and
 * is reported here as 404.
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
    const payload = parseProductInput(parsed.body);

    const { data, error } = await authedSupabase()
      .from('products')
      .update(payload)
      .eq('id', idCheck.id)
      .select('id,umkm_id,product_name,price,status,image_url,description,category,is_available')
      .maybeSingle();

    if (error) throw error;
    if (!data) return jsonError('Produk tidak ditemukan atau bukan milik Anda.', 404);

    return NextResponse.json({ data });
  } catch (error) {
    return toErrorResponse(error, 'Gagal memperbarui data produk.');
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const idCheck = requireUuidParam(params.id);
  if (!idCheck.ok) return idCheck.response;

  try {
    const { data, error } = await authedSupabase()
      .from('products')
      .delete()
      .eq('id', idCheck.id)
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!data) return jsonError('Produk tidak ditemukan atau bukan milik Anda.', 404);

    return NextResponse.json({ data: { id: data.id } });
  } catch (error) {
    return toErrorResponse(error, 'Gagal menghapus data produk.');
  }
}
