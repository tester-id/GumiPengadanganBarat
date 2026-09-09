import { NextResponse } from 'next/server';
import {
  authedSupabase,
  jsonError,
  readJsonBody,
  requireUser,
  requireUuidParam,
  toErrorResponse,
} from '@/lib/api';
import { parseProductionRecordInput } from '@/lib/validation';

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
    const payload = parseProductionRecordInput(parsed.body);

    const { data, error } = await authedSupabase()
      .from('production_records')
      .update(payload)
      .eq('id', idCheck.id)
      .select('id,dusun_id,commodity_name,farmer_group,year,volume_tonnes,dusun(id,name)')
      .maybeSingle();

    if (error) throw error;
    if (!data) return jsonError('Data produksi tidak ditemukan atau Anda tidak memiliki akses admin.', 404);

    return NextResponse.json({ data });
  } catch (error) {
    return toErrorResponse(error, 'Gagal memperbarui data produksi panen.');
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const idCheck = requireUuidParam(params.id);
  if (!idCheck.ok) return idCheck.response;

  try {
    const { data, error } = await authedSupabase()
      .from('production_records')
      .delete()
      .eq('id', idCheck.id)
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!data) return jsonError('Data produksi tidak ditemukan atau Anda tidak memiliki akses admin.', 404);

    return NextResponse.json({ data: { id: data.id } });
  } catch (error) {
    return toErrorResponse(error, 'Gagal menghapus data produksi panen.');
  }
}
