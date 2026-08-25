import { NextResponse } from 'next/server';
import {
  authedSupabase,
  jsonError,
  readJsonBody,
  requireUser,
  toErrorResponse,
} from '@/lib/api';
import { getPublishedProducts } from '@/lib/data/queries';
import { parseProductInput } from '@/lib/validation';

/**
 * `/api/products`
 *
 * GET  - published products whose parent UMKM is also published.
 * POST - authenticated + validated. The insert is additionally gated by the
 *        `products_insert_owner` RLS policy, so a seller cannot attach a
 *        product to someone else's shop even with a valid session.
 */

export const revalidate = 300;

export async function GET() {
  const products = await getPublishedProducts();
  return NextResponse.json(
    { data: products, count: products.length },
    { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } }
  );
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const payload = parseProductInput(parsed.body);

    const { data, error } = await authedSupabase()
      .from('products')
      .insert([payload])
      .select('id,umkm_id,product_name,price,status,image_url,description,category,is_available')
      .single();

    if (error) throw error;
    if (!data) return jsonError('Gagal menyimpan data produk.', 500);

    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error, 'Gagal menyimpan data produk.');
  }
}
