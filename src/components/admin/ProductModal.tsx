'use client';

import React, { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import type { Category, Product, PublicationStatus, UmkmCommodity } from '@/lib/types';
import { ApiError, createEntity, issuesByField, updateEntity } from '@/lib/admin-client';
import { FormShell, SelectInput, StatusPicker, TextArea, TextInput } from './FormShell';
import ImageUploadField from './ImageUploadField';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  initialData?: Product | null;
  umkmList: UmkmCommodity[];
}

const CATEGORY_OPTIONS: { value: Category; label: string }[] = [
  { value: 'AGRICULTURE', label: 'Pertanian & Perkebunan' },
  { value: 'CRAFTS', label: 'Kerajinan & Tenun' },
  { value: 'CULINARY', label: 'Kuliner & Olahan' },
  { value: 'LIVESTOCK', label: 'Peternakan' },
  { value: 'SERVICES', label: 'Jasa & Bengkel' },
];

export default function ProductModal({
  isOpen,
  onClose,
  onSaved,
  initialData,
  umkmList,
}: ProductModalProps) {
  const [umkmId, setUmkmId] = useState(initialData?.umkmId ?? umkmList[0]?.id ?? '');
  const [productName, setProductName] = useState(initialData?.productName ?? '');
  const [price, setPrice] = useState(String(initialData?.price ?? ''));
  const [category, setCategory] = useState<Category>(initialData?.category ?? 'AGRICULTURE');
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl ?? '');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [isAvailable, setIsAvailable] = useState(initialData?.isAvailable ?? true);
  const [status, setStatus] = useState<PublicationStatus>(initialData?.status ?? 'DRAFT');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    const payload = {
      umkmId,
      productName,
      price,
      category,
      imageUrl,
      description,
      isAvailable,
      status,
    };

    try {
      if (initialData?.id) {
        await updateEntity('products', initialData.id, payload);
      } else {
        await createEntity('products', payload);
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
      title={initialData ? 'Edit Produk E-Katalog' : 'Tambah Produk E-Katalog'}
      icon={<ShoppingBag className="h-5 w-5" aria-hidden="true" />}
      onSubmit={handleSubmit}
      submitting={submitting}
      formError={formError}
    >
      {umkmList.length === 0 ? (
        <p className="rounded-xl border border-amber-800 bg-amber-950/50 p-3 text-xs font-semibold text-amber-300">
          Belum ada UMKM terdaftar. Tambahkan UMKM terlebih dahulu - sebuah produk tidak boleh lepas
          dari pemiliknya.
        </p>
      ) : (
        <SelectInput
          label="UMKM Pemilik Produk"
          name="umkmId"
          required
          value={umkmId}
          onChange={(event) => setUmkmId(event.target.value)}
          error={fieldErrors.umkmId}
          hint="Nomor WhatsApp pada tombol pemesanan diambil dari UMKM ini."
        >
          {umkmList.map((umkm) => (
            <option key={umkm.id} value={umkm.id}>
              {umkm.name} - {umkm.ownerName}
              {umkm.status !== 'PUBLISHED' ? ` (${umkm.status})` : ''}
            </option>
          ))}
        </SelectInput>
      )}

      <TextInput
        label="Nama Produk"
        name="productName"
        required
        value={productName}
        onChange={(event) => setProductName(event.target.value)}
        placeholder="Contoh: Beras Organik Merah 5 kg"
        error={fieldErrors.productName}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <TextInput
          label="Harga (Rupiah)"
          name="price"
          required
          mono
          inputMode="numeric"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          placeholder="65000"
          hint="Tulis angka saja, tanpa titik atau 'Rp'."
          error={fieldErrors.price}
        />

        <SelectInput
          label="Kategori Produk"
          name="category"
          required
          value={category}
          onChange={(event) => setCategory(event.target.value as Category)}
          error={fieldErrors.category}
        >
          {CATEGORY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectInput>
      </div>

      <ImageUploadField
        label="Foto Produk"
        value={imageUrl}
        onChange={setImageUrl}
        folder={`products/${umkmId || 'umum'}`}
        error={fieldErrors.imageUrl}
      />

      <TextArea
        label="Deskripsi Produk"
        name="description"
        rows={3}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Ditanam tanpa pestisida kimia, dipanen langsung oleh kelompok tani..."
        error={fieldErrors.description}
      />

      <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-slate-800 bg-slate-950 px-4 py-3">
        <input
          type="checkbox"
          checked={isAvailable}
          onChange={(event) => setIsAvailable(event.target.checked)}
          className="h-4 w-4 accent-emerald-500"
        />
        <span className="text-xs font-semibold text-slate-300">
          Stok tersedia sekarang
          <span className="mt-0.5 block font-normal text-slate-500">
            Jika dimatikan, produk ditandai &ldquo;Pre-Order&rdquo; di katalog.
          </span>
        </span>
      </label>

      <StatusPicker
        value={status}
        onChange={setStatus}
        error={fieldErrors.status}
        publishRequirement="harga harus lebih dari Rp 0, dan UMKM pemiliknya juga harus berstatus Terbit."
      />
    </FormShell>
  );
}
