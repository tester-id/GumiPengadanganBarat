<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ProductionRecordRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $merge = [];
        if ($this->has('dusunId') && !$this->has('dusun_id')) {
            $merge['dusun_id'] = $this->input('dusunId');
        }
        if ($this->has('commodityName') && !$this->has('commodity_name')) {
            $merge['commodity_name'] = $this->input('commodityName');
        }
        if ($this->has('farmerGroup') && !$this->has('farmer_group')) {
            $merge['farmer_group'] = $this->input('farmerGroup');
        }
        if ($this->has('volumeTonnes') && !$this->has('volume_tonnes')) {
            $merge['volume_tonnes'] = $this->input('volumeTonnes');
        }
        if (!empty($merge)) {
            $this->merge($merge);
        }
    }

    public function rules(): array
    {
        return [
            'dusun_id' => ['required', 'uuid', 'exists:dusun,id'],
            'commodity_name' => ['required', 'string', 'min:2', 'max:255'],
            'farmer_group' => ['required', 'string', 'min:2', 'max:255'],
            'year' => ['required', 'integer', 'between:1990,2100'],
            'volume_tonnes' => ['required', 'numeric', 'gte:0'],
        ];
    }

    public function messages(): array
    {
        return [
            'dusun_id.required' => 'Dusun wajib dipilih.',
            'dusun_id.exists' => 'Data dusun tidak ditemukan di database.',
            'commodity_name.required' => 'Nama komoditas wajib diisi.',
            'farmer_group.required' => 'Nama kelompok tani wajib diisi.',
            'year.between' => 'Tahun panen harus antara 1990 dan 2100.',
            'volume_tonnes.gte' => 'Volume panen tidak boleh bernilai negatif.',
        ];
    }
}
