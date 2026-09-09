'use client';

import React, { useState } from 'react';
import { TrendingUp } from 'lucide-react';
import type { ProductionRecord } from '@/lib/types';
import { ApiError, createEntity, issuesByField, updateEntity } from '@/lib/admin-client';
import { FormShell, SelectInput, TextInput } from './FormShell';

interface ProductionRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  initialData?: ProductionRecord | null;
  dusunList?: { id: string; name: string }[];
}

const DEFAULT_DUSUNS = [
  { id: 'd1111111-1111-1111-1111-111111111111', name: 'Dusun Barat' },
  { id: 'd2222222-2222-2222-2222-222222222222', name: 'Dusun Lauk' },
  { id: 'd3333333-3333-3333-3333-333333333333', name: 'Dusun Utara' },
  { id: 'd4444444-4444-4444-4444-444444444444', name: 'Dusun Daya' },
  { id: 'd5555555-5555-5555-5555-555555555555', name: 'Dusun Timur' },
];

const COMMODITY_SUGGESTIONS = [
  'Padi Beras Organik',
  'Kopi Robusta Rinjani',
  'Jagung Manis',
  'Tembakau Rajang',
  'Cabai Rawit',
  'Sayuran Segar',
  'Cengkeh',
];

export default function ProductionRecordModal({
  isOpen,
  onClose,
  onSaved,
  initialData,
  dusunList = DEFAULT_DUSUNS,
}: ProductionRecordModalProps) {
  const currentYear = new Date().getFullYear();
  const [commodityName, setCommodityName] = useState(initialData?.commodityName ?? '');
  const [farmerGroup, setFarmerGroup] = useState(initialData?.farmerGroup ?? '');
  const [dusunId, setDusunId] = useState(initialData?.dusunId ?? dusunList[0]?.id ?? '');
  const [year, setYear] = useState(String(initialData?.year ?? currentYear));
  const [volumeTonnes, setVolumeTonnes] = useState(
    initialData?.volumeTonnes !== undefined ? String(initialData.volumeTonnes) : ''
  );

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    const payload = {
      commodityName,
      farmerGroup: farmerGroup.trim() || '-',
      dusunId: dusunId.trim() || null,
      year: Number(year),
      volumeTonnes: Number(volumeTonnes),
    };

    try {
      if (initialData?.id) {
        await updateEntity('production-records', initialData.id, payload);
      } else {
        await createEntity('production-records', payload);
      }
      onSaved();
      onClose();
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
        setFieldErrors(issuesByField(error.issues));
      } else {
        setFormError('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FormShell
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Data Histori & Tren Panen' : 'Tambah Data Panen Tahunan Desa'}
      icon={<TrendingUp className="h-5 w-5" aria-hidden="true" />}
      onSubmit={handleSubmit}
      submitting={submitting}
      formError={formError}
    >
      <div className="space-y-4">
        <div>
          <TextInput
            label="Nama Komoditas Panen"
            name="commodityName"
            required
            value={commodityName}
            onChange={(event) => setCommodityName(event.target.value)}
            placeholder="Contoh: Padi Beras Organik"
            hint="Nama komoditas utama yang diukur volume panennya."
            error={fieldErrors.commodityName}
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className="self-center text-[10px] text-slate-500">Pilihan cepat:</span>
            {COMMODITY_SUGGESTIONS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCommodityName(item)}
                className="rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] text-slate-400 hover:border-emerald-500/40 hover:text-emerald-300"
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <SelectInput
            label="Wilayah Dusun"
            name="dusunId"
            value={dusunId}
            onChange={(event) => setDusunId(event.target.value)}
            error={fieldErrors.dusunId}
          >
            <option value="">Pilih Dusun...</option>
            {dusunList.map((dusun) => (
              <option key={dusun.id} value={dusun.id}>
                {dusun.name}
              </option>
            ))}
          </SelectInput>

          <TextInput
            label="Nama Kelompok Tani (Poktan)"
            name="farmerGroup"
            value={farmerGroup}
            onChange={(event) => setFarmerGroup(event.target.value)}
            placeholder="Contoh: Tani Makmur (atau '-' bila umum)"
            hint="Nama kelompok tani produsen komoditas."
            error={fieldErrors.farmerGroup}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextInput
            label="Tahun Panen"
            name="year"
            required
            type="number"
            min={1990}
            max={2100}
            value={year}
            onChange={(event) => setYear(event.target.value)}
            placeholder="2024"
            error={fieldErrors.year}
          />

          <TextInput
            label="Volume Panen (Ton)"
            name="volumeTonnes"
            required
            mono
            inputMode="decimal"
            value={volumeTonnes}
            onChange={(event) => setVolumeTonnes(event.target.value)}
            placeholder="Contoh: 142.5"
            hint="Total tonase panen tahunan komoditas ini."
            error={fieldErrors.volumeTonnes}
          />
        </div>
      </div>
    </FormShell>
  );
}
