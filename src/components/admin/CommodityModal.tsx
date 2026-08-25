'use client';

import React, { useState } from 'react';
import { Globe, MapPin } from 'lucide-react';
import MapWrapper from '@/components/map/MapWrapper';
import type { Category, PublicationStatus, UmkmCommodity } from '@/lib/types';
import { VILLAGE_CENTER } from '@/lib/env';
import { slugify } from '@/lib/validation';
import { ApiError, createEntity, issuesByField, updateEntity } from '@/lib/admin-client';
import { FormShell, SelectInput, StatusPicker, TextArea, TextInput } from './FormShell';

interface CommodityModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Called after a successful write so the dashboard can refetch. */
  onSaved: () => void;
  initialData?: UmkmCommodity | null;
}

const CATEGORY_OPTIONS: { value: Category; label: string }[] = [
  { value: 'AGRICULTURE', label: 'Pertanian & Perkebunan' },
  { value: 'CRAFTS', label: 'Kerajinan & Tenun' },
  { value: 'CULINARY', label: 'Kuliner & Olahan' },
  { value: 'LIVESTOCK', label: 'Peternakan' },
  { value: 'SERVICES', label: 'Jasa & Bengkel' },
];

export default function CommodityModal({
  isOpen,
  onClose,
  onSaved,
  initialData,
}: CommodityModalProps) {
  const [name, setName] = useState(initialData?.name ?? '');
  const [slug, setSlug] = useState(initialData?.slug ?? '');
  // Tracks whether the admin has taken manual control of the slug. Without it,
  // typing in the name field would overwrite a hand-edited slug - and for an
  // existing row that silently changes a URL people may already have printed.
  const [slugTouched, setSlugTouched] = useState(Boolean(initialData?.slug));
  const [category, setCategory] = useState<Category>(initialData?.category ?? 'AGRICULTURE');
  const [ownerName, setOwnerName] = useState(initialData?.ownerName ?? '');
  const [phoneNumber, setPhoneNumber] = useState(initialData?.phoneNumber ?? '');
  const [latitude, setLatitude] = useState(String(initialData?.latitude ?? VILLAGE_CENTER.lat));
  const [longitude, setLongitude] = useState(String(initialData?.longitude ?? VILLAGE_CENTER.lng));
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [address, setAddress] = useState(initialData?.address ?? '');
  const [status, setStatus] = useState<PublicationStatus>(initialData?.status ?? 'DRAFT');

  const [showMapPicker, setShowMapPicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  };

  const handlePickLocation = (lat: number, lng: number) => {
    setLatitude(lat.toFixed(6));
    setLongitude(lng.toFixed(6));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    const payload = {
      name,
      slug,
      category,
      ownerName,
      phoneNumber,
      latitude,
      longitude,
      description,
      address,
      status,
    };

    try {
      if (initialData?.id) {
        await updateEntity('commodities', initialData.id, payload);
      } else {
        await createEntity('commodities', payload);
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

  const numericLat = Number(latitude);
  const numericLng = Number(longitude);
  const previewCenter: [number, number] = [
    Number.isFinite(numericLat) ? numericLat : VILLAGE_CENTER.lat,
    Number.isFinite(numericLng) ? numericLng : VILLAGE_CENTER.lng,
  ];

  return (
    <FormShell
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Data UMKM Komoditas' : 'Tambah Komoditas UMKM Baru'}
      icon={<MapPin className="h-5 w-5" aria-hidden="true" />}
      onSubmit={handleSubmit}
      submitting={submitting}
      formError={formError}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <TextInput
          label="Nama UMKM / Usaha"
          name="name"
          required
          value={name}
          onChange={(event) => handleNameChange(event.target.value)}
          placeholder="Contoh: Tani Makmur Pengadangan"
          error={fieldErrors.name}
        />
        <TextInput
          label="URL Slug (/umkm/[slug])"
          name="slug"
          required
          mono
          value={slug}
          onChange={(event) => {
            setSlugTouched(true);
            setSlug(event.target.value);
          }}
          placeholder="tani-makmur-pengadangan"
          hint="Huruf kecil, angka, dan tanda hubung."
          error={fieldErrors.slug}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <SelectInput
          label="Kategori Komoditas"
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

        <TextInput
          label="Nama Pemilik / Pengelola"
          name="ownerName"
          required
          value={ownerName}
          onChange={(event) => setOwnerName(event.target.value)}
          placeholder="Contoh: H. Amaq Sutrisno"
          error={fieldErrors.ownerName}
        />
      </div>

      <TextInput
        label="Nomor WhatsApp"
        name="phoneNumber"
        required
        mono
        inputMode="tel"
        value={phoneNumber}
        onChange={(event) => setPhoneNumber(event.target.value)}
        placeholder="081234567890"
        hint="Boleh 08xx, +62 8xx, atau 628xx - akan dinormalkan otomatis."
        error={fieldErrors.phoneNumber}
      />

      <div className="space-y-2 border-t border-slate-800/80 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
            <Globe className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            Koordinat Geospasial (Latitude &amp; Longitude)
          </span>
          <button
            type="button"
            onClick={() => setShowMapPicker((value) => !value)}
            className="flex min-h-[36px] items-center gap-1 text-xs font-bold text-emerald-400 hover:underline"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {showMapPicker ? 'Sembunyikan Peta' : 'Pilih Titik di Peta'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <TextInput
            label="Latitude"
            name="latitude"
            required
            mono
            inputMode="decimal"
            value={latitude}
            onChange={(event) => setLatitude(event.target.value)}
            error={fieldErrors.latitude}
          />
          <TextInput
            label="Longitude"
            name="longitude"
            required
            mono
            inputMode="decimal"
            value={longitude}
            onChange={(event) => setLongitude(event.target.value)}
            error={fieldErrors.longitude}
          />
        </div>

        {showMapPicker && (
          <div className="overflow-hidden rounded-2xl border border-slate-800">
            {/* eager: the picker lives in a modal that never scrolls into the
                viewport in the IntersectionObserver sense. */}
            <MapWrapper
              eager
              commodities={[]}
              center={previewCenter}
              zoom={15}
              interactiveSelectMode
              onSelectLocation={handlePickLocation}
              selectedLocation={{ lat: previewCenter[0], lng: previewCenter[1] }}
            />
          </div>
        )}
      </div>

      <TextArea
        label="Deskripsi Usaha"
        name="description"
        rows={3}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Deskripsi singkat komoditas dan hasil usaha..."
        error={fieldErrors.description}
      />

      <TextInput
        label="Alamat Dusun / Lokasi Usaha"
        name="address"
        value={address}
        onChange={(event) => setAddress(event.target.value)}
        placeholder="Dusun Barat, Desa Pengadangan Barat"
        error={fieldErrors.address}
      />

      <StatusPicker
        value={status}
        onChange={setStatus}
        error={fieldErrors.status}
        publishRequirement="alamat dusun wajib terisi, koordinat harus berada di wilayah Lombok Timur, dan nomor WhatsApp harus valid."
      />
    </FormShell>
  );
}
