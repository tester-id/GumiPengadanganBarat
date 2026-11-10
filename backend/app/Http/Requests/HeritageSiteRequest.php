<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class HeritageSiteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public const BBOX = [
        'min_lat' => -8.6500,
        'max_lat' => -8.6000,
        'min_lng' => 116.4000,
        'max_lng' => 116.4500,
    ];

    public const STATUSES = [
        'DRAFT',
        'PUBLISHED',
        'ARCHIVED',
    ];

    protected function prepareForValidation(): void
    {
        $merge = [];
        if ($this->has('orderInTrail') && !$this->has('order_in_trail')) {
            $merge['order_in_trail'] = $this->input('orderInTrail');
        }
        if ($this->has('shortDescription') && !$this->has('short_desc')) {
            $merge['short_desc'] = $this->input('shortDescription');
        }
        if ($this->has('fullNarrative') && !$this->has('full_narrative')) {
            $merge['full_narrative'] = $this->input('fullNarrative');
        }
        if ($this->has('googleMapsUrl') && !$this->has('google_maps_url')) {
            $merge['google_maps_url'] = $this->input('googleMapsUrl');
        }
        if ($this->has('videoUrl') && !$this->has('video_url')) {
            $merge['video_url'] = $this->input('videoUrl');
        }
        if ($this->has('imageUrl') && !$this->has('image_url')) {
            $merge['image_url'] = $this->input('imageUrl');
        }
        if ($this->has('galleryImages') && !$this->has('gallery_images')) {
            $merge['gallery_images'] = $this->input('galleryImages');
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
            'subcategory' => ['required', 'string', 'max:255'],
            'order_in_trail' => ['required', 'integer', 'between:1,99'],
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
            'google_maps_url' => ['required', 'string', 'max:500'],
            'image_url' => ['nullable', 'string', 'max:1000'],
            'gallery_images' => ['nullable', 'array', 'max:12'],
            'gallery_images.*' => ['string'],
            'video_url' => ['nullable', 'string', 'max:500'],
        ];

        if ($status === 'PUBLISHED') {
            $rules['short_desc'] = ['required', 'string', 'min:20'];
            $rules['full_narrative'] = ['required', 'string', 'min:80'];
            $rules['address'] = ['required', 'string', 'min:5'];
        } else {
            $rules['short_desc'] = ['nullable', 'string'];
            $rules['full_narrative'] = ['nullable', 'string'];
            $rules['address'] = ['nullable', 'string'];
        }

        return $rules;
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama situs bersejarah wajib diisi.',
            'order_in_trail.between' => 'Nomor urut rute wisata napak tilas harus antara 1 sampai 99.',
            'latitude.between' => 'Koordinat Latitude berada di luar batas Desa Pengadangan Barat (-8.6500 s.d. -8.6000).',
            'longitude.between' => 'Koordinat Longitude berada di luar batas Desa Pengadangan Barat (116.4000 s.d. 116.4500).',
            'short_desc.min' => 'Ringkasan narasi sejarah minimal 20 karakter untuk status Terbit (PUBLISHED).',
            'full_narrative.min' => 'Narasi sejarah lengkap kurasi pemangku adat minimal 80 karakter untuk status Terbit (PUBLISHED).',
            'address.min' => 'Alamat lokasi situs minimal 5 karakter.',
        ];
    }
}
