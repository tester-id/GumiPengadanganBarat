'use client';

import React, { useState } from 'react';
import { Camera, Globe, MapPin, ScrollText } from 'lucide-react';
import MapWrapper from '@/components/map/MapWrapper';
import type { HeritageSite, PublicationStatus } from '@/lib/types';
import { VILLAGE_CENTER } from '@/lib/env';
import { slugify } from '@/lib/validation';
import { ApiError, createEntity, issuesByField, updateEntity } from '@/lib/admin-client';
import { FormShell, StatusPicker, TextArea, TextInput } from './FormShell';
import ImageUploadField from './ImageUploadField';
import GalleryUploadField from './GalleryUploadField';

interface HeritageSiteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  initialData?: HeritageSite | null;
}

export default function HeritageSiteModal({
  isOpen,
  onClose,
  onSaved,
  initialData,
}: HeritageSiteModalProps) {
  const [name, setName] = useState(initialData?.name ?? '');
  const [slug, setSlug] = useState(initialData?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(initialData?.slug));
  const [subcategory, setSubcategory] = useState(initialData?.subcategory ?? '');
  const [orderInTrail, setOrderInTrail] = useState(String(initialData?.orderInTrail ?? 1));
  const [latitude, setLatitude] = useState(String(initialData?.latitude ?? VILLAGE_CENTER.lat));
  const [longitude, setLongitude] = useState(String(initialData?.longitude ?? VILLAGE_CENTER.lng));
  const [address, setAddress] = useState(initialData?.address ?? '');
  const [shortDescription, setShortDescription] = useState(initialData?.shortDescription ?? '');
  const [fullNarrative, setFullNarrative] = useState(initialData?.fullNarrative ?? '');
  const [googleMapsUrl, setGoogleMapsUrl] = useState(initialData?.googleMapsUrl ?? '');
  const [videoUrl, setVideoUrl] = useState(initialData?.videoUrl ?? '');

  const initialImages = initialData?.galleryImages ?? [];
  const resolvedCover = initialData?.imageUrl ?? initialImages[0] ?? '';
  const [imageUrl, setImageUrl] = useState(resolvedCover);
  const [galleryImages, setGalleryImages] = useState<string[]>(
    resolvedCover ? initialImages.filter((url) => url !== resolvedCover) : initialImages
  );

  const [status, setStatus] = useState<PublicationStatus>(initialData?.status ?? 'DRAFT');

  const [showMapPicker, setShowMapPicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    const combinedGallery: string[] = [];
    if (imageUrl) combinedGallery.push(imageUrl);
    for (const img of galleryImages) {
      if (img && !combinedGallery.includes(img)) combinedGallery.push(img);
    }

    const payload = {
      name,
      slug,
      subcategory,
      orderInTrail: Number(orderInTrail),
      latitude,
      longitude,
      address,
      shortDescription,
      fullNarrative,
      googleMapsUrl,
      videoUrl: videoUrl.trim() || null,
      imageUrl: imageUrl || combinedGallery[0] || null,
      galleryImages: combinedGallery,
      status,
    };

    try {
      if (initialData?.id) {
        await updateEntity('heritage', initialData.id, payload);
      } else {
        await createEntity('heritage', payload);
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

  const narrativeLength = fullNarrative.trim().length;

  return (
    <FormShell
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Situs Wisata Sejarah' : 'Tambah Situs Wisata Sejarah'}
      icon={<ScrollText className="h-5 w-5" aria-hidden="true" />}
      onSubmit={handleSubmit}
      submitting={submitting}
      formError={formError}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <TextInput
          label="Nama Situs"
          name="name"
          required
          value={name}
          onChange={(event) => handleNameChange(event.target.value)}
          placeholder="Contoh: Makam Keramat Batu Gong"
          error={fieldErrors.name}
        />
        <TextInput
          label="URL Slug (/histories/[slug])"
          name="slug"
          required
          mono
          value={slug}
          onChange={(event) => {
            setSlugTouched(true);
            setSlug(event.target.value);
          }}
          placeholder="makam-keramat-batu-gong"
          hint="Tercetak pada plakat QR Code - hindari mengubahnya setelah plakat dipasang."
          error={fieldErrors.slug}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <TextInput
          label="Sub-kategori Situs"
          name="subcategory"
          required
          value={subcategory}
          onChange={(event) => setSubcategory(event.target.value)}
          placeholder="Hutan Sakral & Batu Keramat"
          error={fieldErrors.subcategory}
        />
        <TextInput
          label="Urutan Titik Ziarah"
          name="orderInTrail"
          required
          type="number"
          min={1}
          max={99}
          value={orderInTrail}
          onChange={(event) => setOrderInTrail(event.target.value)}
          hint="Menentukan urutan garis rute pada peta napak tilas."
          error={fieldErrors.orderInTrail}
        />
      </div>

      <div className="space-y-2 border-t border-slate-800/80 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
            <Globe className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            Koordinat Situs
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
            <MapWrapper
              eager
              commodities={[]}
              center={previewCenter}
              zoom={16}
              interactiveSelectMode
              onSelectLocation={(lat, lng) => {
                setLatitude(lat.toFixed(6));
                setLongitude(lng.toFixed(6));
              }}
              selectedLocation={{ lat: previewCenter[0], lng: previewCenter[1] }}
            />
          </div>
        )}
      </div>

      <TextInput
        label="Alamat / Dusun Situs"
        name="address"
        required
        value={address}
        onChange={(event) => setAddress(event.target.value)}
        placeholder="Dusun Pengadangan Barat, Kecamatan Pringgasela"
        error={fieldErrors.address}
      />

      <TextInput
        label="Tautan Google Maps"
        name="googleMapsUrl"
        required
        mono
        value={googleMapsUrl}
        onChange={(event) => setGoogleMapsUrl(event.target.value)}
        placeholder="https://maps.app.goo.gl/..."
        hint="Dipakai tombol navigasi peziarah. Wajib tautan Google Maps."
        error={fieldErrors.googleMapsUrl}
      />

      <TextArea
        label="Deskripsi Singkat"
        name="shortDescription"
        required
        rows={3}
        value={shortDescription}
        onChange={(event) => setShortDescription(event.target.value)}
        placeholder="Ringkasan satu paragraf yang tampil pada kartu dan popup peta."
        hint="Minimal 20 karakter."
        error={fieldErrors.shortDescription}
      />

      <TextArea
        label="Narasi Sejarah Lengkap"
        name="fullNarrative"
        required
        rows={8}
        value={fullNarrative}
        onChange={(event) => setFullNarrative(event.target.value)}
        placeholder={
          'Narasi lengkap hasil kurasi pemangku adat desa.\n\nPisahkan antar-paragraf dengan satu baris kosong.'
        }
        hint={`Minimal 80 karakter untuk dapat diterbitkan. Saat ini: ${narrativeLength} karakter.`}
        error={fieldErrors.fullNarrative}
      />

      <div className="space-y-4 border-t border-slate-800/80 pt-4">
        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
          <Camera className="h-4 w-4" aria-hidden="true" />
          Dokumentasi Visual &amp; Galeri Foto Sejarah
        </h3>

        <ImageUploadField
          label="Foto Utama Situs (Tampil di Cover Banner & Popup Peta)"
          value={imageUrl}
          onChange={setImageUrl}
          folder={`heritage/${slug || 'umum'}/cover`}
          error={fieldErrors.imageUrl}
        />

        <GalleryUploadField
          label="Galeri Foto Sejarah &amp; Religi (+ Tambah Foto Dokumentasi)"
          images={galleryImages}
          onChange={setGalleryImages}
          folder={`heritage/${slug || 'umum'}/gallery`}
          maxImages={11}
          hint="Unggah foto artefak kuno, pohon sakral, batu prasasti, dan suasana ziarah situs (maksimal 11 foto tambahan)."
          error={fieldErrors.galleryImages}
        />
      </div>

      <TextInput
        label="Tautan Video Dokumenter (YouTube)"
        name="videoUrl"
        mono
        value={videoUrl ?? ''}
        onChange={(event) => setVideoUrl(event.target.value)}
        placeholder="https://www.youtube.com/watch?v=... atau https://www.youtube.com/embed/..."
        hint="Mendukung link YouTube biasa maupun format embed. Video di-stream YouTube, tanpa beban bandwidth desa."
        error={fieldErrors.videoUrl}
      />

      <StatusPicker
        value={status}
        onChange={setStatus}
        error={fieldErrors.status}
        publishRequirement="deskripsi singkat minimal 20 karakter dan narasi lengkap minimal 80 karakter."
      />
    </FormShell>
  );
}
