import { NextResponse } from 'next/server';
import {
  authedSupabase,
  jsonError,
  readJsonBody,
  requireUser,
  toErrorResponse,
} from '@/lib/api';
import { getProductionRecords } from '@/lib/data/queries';
import { parseProductionRecordInput } from '@/lib/validation';

export const revalidate = 300;

export async function GET() {
  const records = await getProductionRecords();
  return NextResponse.json(
    { data: records, count: records.length },
    { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } }
  );
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const parsed = await readJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const payload = parseProductionRecordInput(parsed.body);

    const { data, error } = await authedSupabase()
      .from('production_records')
      .insert([payload])
      .select('id,dusun_id,commodity_name,farmer_group,year,volume_tonnes,dusun(id,name)')
      .single();

    if (error) throw error;
    if (!data) return jsonError('Gagal menyimpan data produksi panen.', 500);

    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error, 'Gagal menyimpan data produksi panen.');
  }
}
