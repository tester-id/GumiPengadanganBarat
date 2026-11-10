<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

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
        if ($this->has('productName') && !$this->has('product_name')) {
            $merge['product_name'] = $this->input('productName');
        }
        if ($this->has('umkmId') && !$this->has('umkm_id')) {
            $merge['umkm_id'] = $this->input('umkmId');
        }
        if ($this->has('imageUrl') && !$this->has('image_url')) {
            $merge['image_url'] = $this->input('imageUrl');
        }
        if ($this->has('isAvailable') && !$this->has('is_available')) {
            $merge['is_available'] = $this->input('isAvailable');
        }
        if (!empty($merge)) {
            $this->merge($merge);
        }
    }

    public function rules(): array
    {
        $status = $this->input('status', 'DRAFT');

        $rules = [
            'umkm_id' => ['required', 'uuid', 'exists:umkm_commodities,id'],
            'product_name' => ['required', 'string', 'min:3', 'max:255'],
            'category' => ['nullable', Rule::in(self::CATEGORIES)],
            'status' => ['required', Rule::in(self::STATUSES)],
            'is_available' => ['boolean'],
            'description' => ['nullable', 'string'],
            'image_url' => ['nullable', 'string', 'max:1000'],
        ];

        if ($status === 'PUBLISHED') {
            $rules['price'] = ['required', 'numeric', 'gt:0'];
            $rules['description'] = ['required', 'string', 'min:5'];
            $rules['image_url'] = ['required', 'string', 'max:1000'];
        } else {
            $rules['price'] = ['required', 'numeric', 'gte:0'];
        }

        return $rules;
    }

    public function messages(): array
    {
        return [
            'umkm_id.required' => 'UMKM pemilik produk wajib dipilih.',
            'umkm_id.exists' => 'Data UMKM yang dipilih tidak ditemukan di database.',
            'product_name.required' => 'Nama produk wajib diisi.',
            'product_name.min' => 'Nama produk minimal 3 karakter.',
            'price.required' => 'Harga produk wajib diisi.',
            'price.gt' => 'Harga produk berstatus Terbit (PUBLISHED) harus lebih besar dari Rp0.',
            'price.gte' => 'Harga produk tidak boleh bernilai negatif.',
            'description.required' => 'Deskripsi produk wajib diisi untuk status Terbit (PUBLISHED).',
            'image_url.required' => 'Foto produk wajib diunggah untuk status Terbit (PUBLISHED).',
        ];
    }
}
