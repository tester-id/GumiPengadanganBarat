'use client';

import React, { useState } from 'react';
import { Camera, Clock, ExternalLink, Globe, Image as ImageIcon, MapPin, Share2, Video } from 'lucide-react';
import MapWrapper from '@/components/map/MapWrapper';
import type { Category, PublicationStatus, UmkmCommodity } from '@/lib/types';
import { VILLAGE_CENTER } from '@/lib/env';
import { slugify } from '@/lib/validation';
import { ApiError, createEntity, issuesByField, updateEntity } from '@/lib/admin-client';
import { FormShell, SelectInput, StatusPicker, TextArea, TextInput } from './FormShell';
import ImageUploadField from './ImageUploadField';
import GalleryUploadField from './GalleryUploadField';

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
  const [slugTouched, setSlugTouched] = useState(Boolean(initialData?.slug));
  const [category, setCategory] = useState<Category>(initialData?.category ?? 'AGRICULTURE');
  const [ownerName, setOwnerName] = useState(initialData?.ownerName ?? '');
  const [phoneNumber, setPhoneNumber] = useState(initialData?.phoneNumber ?? '');
  const [latitude, setLatitude] = useState(String(initialData?.latitude ?? VILLAGE_CENTER.lat));
  const [longitude, setLongitude] = useState(String(initialData?.longitude ?? VILLAGE_CENTER.lng));
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [address, setAddress] = useState(initialData?.address ?? '');
  const [googleMapsUrl, setGoogleMapsUrl] = useState(initialData?.googleMapsUrl ?? '');

  // Profile Parallax image is galleryImages[0]; documentation gallery is galleryImages.slice(1)
  const initialImages = initialData?.galleryImages ?? [];
  const [profileImage, setProfileImage] = useState(initialImages[0] ?? '');
  const [galleryImages, setGalleryImages] = useState<string[]>(initialImages.slice(1));

  const [operatingHours, setOperatingHours] = useState(initialData?.operatingHours ?? '');
  const [establishedYear, setEstablishedYear] = useState(
    initialData?.establishedYear ? String(initialData.establishedYear) : ''
  );
  const [videoUrl, setVideoUrl] = useState(initialData?.videoUrl ?? '');

  const [instagram, setInstagram] = useState(initialData?.socialLinks?.instagram ?? '');
  const [tiktok, setTiktok] = useState(initialData?.socialLinks?.tiktok ?? '');
  const [facebook, setFacebook] = useState(initialData?.socialLinks?.facebook ?? '');
  const [youtube, setYoutube] = useState(initialData?.socialLinks?.youtube ?? '');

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

    // Combine profile image as index 0 followed by additional gallery images
    const combinedGallery: string[] = [];
    if (profileImage) combinedGallery.push(profileImage);
    for (const img of galleryImages) {
      if (img && !combinedGallery.includes(img)) combinedGallery.push(img);
    }

    const socialLinks: Record<string, string> = {};
    if (instagram.trim()) socialLinks.instagram = instagram.trim();
    if (tiktok.trim()) socialLinks.tiktok = tiktok.trim();
    if (facebook.trim()) socialLinks.facebook = facebook.trim();
    if (youtube.trim()) socialLinks.youtube = youtube.trim();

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
      googleMapsUrl: googleMapsUrl.trim() || null,
      galleryImages: combinedGallery,
      operatingHours: operatingHours.trim() || null,
      establishedYear: establishedYear ? Number(establishedYear) : null,
      videoUrl: videoUrl.trim() || null,
      socialLinks,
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
      {/* 1. Informasi Pokok Usaha */}
      <div className="space-y-4">
        <h3 className="border-b border-slate-800 pb-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
          1. Informasi Utama UMKM
        </h3>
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

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextInput
            label="Nomor WhatsApp"
            name="phoneNumber"
            required
            mono
            inputMode="tel"
            value={phoneNumber}
            onChange={(event) => setPhoneNumber(event.target.value)}
            placeholder="081234567890"
            hint="Boleh 08xx, +62 8xx, atau 628xx - dinormalkan otomatis."
            error={fieldErrors.phoneNumber}
          />
          <TextInput
            label="Tahun Berdiri (Opsional)"
            name="establishedYear"
            type="number"
            min={1900}
            max={2100}
            value={establishedYear}
            onChange={(event) => setEstablishedYear(event.target.value)}
            placeholder="Contoh: 2018"
            error={fieldErrors.establishedYear}
          />
        </div>
      </div>

      {/* 2. Media Profil Parallax & Galeri Foto Produk */}
      <div className="space-y-4 border-t border-slate-800/80 pt-4">
        <h3 className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-bold uppercase tracking-wider text-amber-400">
          <Camera className="h-4 w-4" aria-hidden="true" />
          2. Media Foto Profil Parallax &amp; Galeri Dokumentasi
        </h3>

        <ImageUploadField
          label="Foto Utama Profil Parallax UMKM (Tampil di Banner Hero Halaman Detail)"
          value={profileImage}
          onChange={setProfileImage}
          folder={`umkm/${slug || 'umum'}/profile`}
          hint="Foto lanskap resolusi baik. Dikecilkan & dikompres otomatis sebelum diunggah ke Supabase Storage."
          error={fieldErrors['galleryImages[0]']}
        />

        <GalleryUploadField
          label="Galeri Foto Produk &amp; Dokumentasi Usaha"
          images={galleryImages}
          onChange={setGalleryImages}
          folder={`umkm/${slug || 'umum'}/gallery`}
          maxImages={11}
          hint="Unggah foto suasana lahan, proses produksi, kemasan produk, atau sertifikat usaha (maksimal 11 foto tambahan)."
          error={fieldErrors.galleryImages}
        />
      </div>

      {/* 3. Lokasi Geospasial & Google Maps */}
      <div className="space-y-4 border-t border-slate-800/80 pt-4">
        <h3 className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
          <Globe className="h-4 w-4" aria-hidden="true" />
          3. Lokasi Geospasial &amp; Navigasi Google Maps
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextInput
            label="Alamat Dusun / Lokasi Usaha"
            name="address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="Dusun Barat, Desa Pengadangan Barat"
            error={fieldErrors.address}
          />
          <TextInput
            label="Tautan Lokasi Google Maps"
            name="googleMapsUrl"
            mono
            value={googleMapsUrl}
            onChange={(event) => setGoogleMapsUrl(event.target.value)}
            placeholder="https://maps.app.goo.gl/..."
            hint="Tautan pin lokasi Google Maps untuk navigasi peziarah & pembeli."
            error={fieldErrors.googleMapsUrl}
          />
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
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
      </div>

      {/* 4. Jam Operasional & Deskripsi Usaha */}
      <div className="space-y-4 border-t border-slate-800/80 pt-4">
        <h3 className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-bold uppercase tracking-wider text-amber-400">
          <Clock className="h-4 w-4" aria-hidden="true" />
          4. Jam Operasional &amp; Deskripsi Usaha
        </h3>

        <TextInput
          label="Jam Operasional"
          name="operatingHours"
          value={operatingHours}
          onChange={(event) => setOperatingHours(event.target.value)}
          placeholder="Contoh: Setiap Hari (08.00 - 17.00 WITA) atau Senin - Sabtu"
          hint="Tampil pada kartu informasi overview di halaman publik UMKM."
          error={fieldErrors.operatingHours}
        />

        <TextArea
          label="Deskripsi Lengkap Usaha"
          name="description"
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Deskripsi komoditas unggulan, sejarah rintisan, proses pengolahan, dan keistimewaan hasil usaha..."
          error={fieldErrors.description}
        />
      </div>

      {/* 5. Video Dokumentasi & Akun Sosial Media */}
      <div className="space-y-4 border-t border-slate-800/80 pt-4">
        <h3 className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-bold uppercase tracking-wider text-purple-400">
          <Share2 className="h-4 w-4" aria-hidden="true" />
          5. Video Dokumentasi &amp; Akun Sosial Media
        </h3>

        <TextInput
          label="Tautan Video Profil / Dokumentasi (YouTube)"
          name="videoUrl"
          mono
          value={videoUrl}
          onChange={(event) => setVideoUrl(event.target.value)}
          placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/..."
          hint="Mendukung link YouTube biasa maupun embed. Video di-stream dari YouTube tanpa membebani bandwidth desa."
          error={fieldErrors.videoUrl}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextInput
            label="Instagram Resmi"
            name="instagram"
            mono
            value={instagram}
            onChange={(event) => setInstagram(event.target.value)}
            placeholder="https://instagram.com/nama_umkm"
            error={fieldErrors['socialLinks.instagram']}
          />
          <TextInput
            label="Akun TikTok"
            name="tiktok"
            mono
            value={tiktok}
            onChange={(event) => setTiktok(event.target.value)}
            placeholder="https://tiktok.com/@nama_umkm"
            error={fieldErrors['socialLinks.tiktok']}
          />
          <TextInput
            label="Halaman Facebook"
            name="facebook"
            mono
            value={facebook}
            onChange={(event) => setFacebook(event.target.value)}
            placeholder="https://facebook.com/nama_umkm"
            error={fieldErrors['socialLinks.facebook']}
          />
          <TextInput
            label="Channel YouTube"
            name="youtube"
            mono
            value={youtube}
            onChange={(event) => setYoutube(event.target.value)}
            placeholder="https://youtube.com/@nama_channel"
            error={fieldErrors['socialLinks.youtube']}
          />
        </div>
      </div>

      {/* 6. Status Publikasi */}
      <div className="border-t border-slate-800/80 pt-4">
        <StatusPicker
          value={status}
          onChange={setStatus}
          error={fieldErrors.status}
          publishRequirement="alamat dusun wajib terisi, koordinat harus berada di wilayah Lombok Timur, dan nomor WhatsApp harus valid."
        />
      </div>
    </FormShell>
  );
}
