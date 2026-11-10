<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UmkmRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Bounding box for Desa Pengadangan Barat:
     * Latitude: -8.6500 to -8.6000
     * Longitude: 116.4000 to 116.4500
     */
    public const BBOX = [
        'min_lat' => -8.6500,
        'max_lat' => -8.6000,
        'min_lng' => 116.4000,
        'max_lng' => 116.4500,
    ];

    public const CATEGORIES = [
        'AGRICULTURE',
        'CRAFTS',
        'CULINARY',
        'SERVICES',
        'LIVESTOCK',
        'HERITAGE',
    ];

    public const STATUSES = [
        'DRAFT',
        'PUBLISHED',
        'ARCHIVED',
    ];

    protected function prepareForValidation(): void
    {
        $merge = [];
        if ($this->has('ownerName') && !$this->has('owner_name')) {
            $merge['owner_name'] = $this->input('ownerName');
        }
        if ($this->has('phoneNumber') && !$this->has('phone_number')) {
            $merge['phone_number'] = $this->input('phoneNumber');
        }
        if ($this->has('galleryImages') && !$this->has('gallery_images')) {
            $merge['gallery_images'] = $this->input('galleryImages');
        }
        if ($this->has('socialLinks') && !$this->has('social_links')) {
            $merge['social_links'] = $this->input('socialLinks');
        }
        if ($this->has('videoUrl') && !$this->has('video_url')) {
            $merge['video_url'] = $this->input('videoUrl');
        }
        if ($this->has('establishedYear') && !$this->has('established_year')) {
            $merge['established_year'] = $this->input('establishedYear');
        }
        if ($this->has('operatingHours') && !$this->has('operating_hours')) {
            $merge['operating_hours'] = $this->input('operatingHours');
        }
        if ($this->has('googleMapsUrl') && !$this->has('google_maps_url')) {
            $merge['google_maps_url'] = $this->input('googleMapsUrl');
        }
        if ($this->has('ownerId') && !$this->has('owner_id')) {
            $merge['owner_id'] = $this->input('ownerId');
        }

        $phoneInput = $this->input('phone_number') ?? $this->input('phoneNumber');
        if ($phoneInput !== null) {
            $phone = preg_replace('/[^\d]/', '', (string)$phoneInput);
            if (str_starts_with($phone, '08')) {
                $phone = '628' . substr($phone, 2);
            } elseif (str_starts_with($phone, '8')) {
                $phone = '628' . substr($phone, 1);
            }
            $merge['phone_number'] = $phone;
        }

        if (!empty($merge)) {
            $this->merge($merge);
        }
    }

    public function rules(): array
    {
        $status = $this->input('status', 'DRAFT');

        $rules = [
            'name' => ['required', 'string', 'min:3', 'max:255'],
            'category' => ['required', Rule::in(self::CATEGORIES)],
            'status' => ['required', Rule::in(self::STATUSES)],
            'latitude' => [
                'required',
                'numeric',
                'between:' . self::BBOX['min_lat'] . ',' . self::BBOX['max_lat'],
            ],
            'longitude' => [
                'required',
                'numeric',
                'between:' . self::BBOX['min_lng'] . ',' . self::BBOX['max_lng'],
            ],
            'owner_name' => ['required', 'string', 'min:2', 'max:255'],
            'owner_id' => ['nullable', 'uuid'],
            'established_year' => ['nullable', 'integer', 'between:1900,2100'],
            'operating_hours' => ['nullable', 'string', 'max:255'],
            'google_maps_url' => ['nullable', 'string', 'max:500'],
            'video_url' => ['nullable', 'string', 'max:500'],
            'gallery_images' => ['nullable', 'array', 'max:12'],
            'gallery_images.*' => ['string'],
            'social_links' => ['nullable', 'array'],
        ];

        if ($status === 'PUBLISHED') {
            $rules['phone_number'] = [
                'required',
                'string',
                'regex:/^628[0-9]{7,12}$/',
            ];
            $rules['description'] = ['required', 'string', 'min:10'];
            $rules['address'] = ['required', 'string', 'min:5'];
            $rules['gallery_images'] = ['required', 'array', 'min:1', 'max:12'];
        } else {
            $rules['phone_number'] = [
                'nullable',
                'string',
                'regex:/^628[0-9]{7,12}$/',
            ];
            $rules['description'] = ['nullable', 'string'];
            $rules['address'] = ['nullable', 'string'];
        }

        return $rules;
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama UMKM wajib diisi.',
            'name.min' => 'Nama UMKM minimal 3 karakter.',
            'category.in' => 'Kategori harus salah satu dari: AGRICULTURE, CRAFTS, CULINARY, SERVICES, LIVESTOCK.',
            'status.in' => 'Status publikasi harus DRAFT, PUBLISHED, atau ARCHIVED.',
            'latitude.between' => 'Titik koordinat Latitude (:input) di luar batas wilayah Desa Pengadangan Barat (-8.6500 s.d. -8.6000).',
            'longitude.between' => 'Titik koordinat Longitude (:input) di luar batas wilayah Desa Pengadangan Barat (116.4000 s.d. 116.4500).',
            'phone_number.required' => 'Nomor WhatsApp wajib diisi untuk status PUBLISHED.',
            'phone_number.regex' => 'Nomor WhatsApp harus nomor Indonesia yang valid (diawali 08 atau 628, minimal 9 digit).',
            'description.required' => 'Deskripsi profil usaha wajib diisi untuk status PUBLISHED.',
            'description.min' => 'Deskripsi minimal 10 karakter.',
            'address.required' => 'Alamat usaha wajib diisi untuk status PUBLISHED.',
            'address.min' => 'Alamat minimal 5 karakter.',
            'gallery_images.required' => 'Minimal 1 foto produk/usaha diunggah untuk status PUBLISHED.',
            'gallery_images.min' => 'Minimal 1 foto produk/usaha diunggah untuk status PUBLISHED.',
            'gallery_images.max' => 'Maksimal 12 foto per UMKM.',
        ];
    }
}
