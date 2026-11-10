<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductionRecordResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'dusunId' => $this->dusun_id ? (string) $this->dusun_id : null,
            'dusun_id' => $this->dusun_id ? (string) $this->dusun_id : null,
            'dusunName' => $this->dusun?->name,
            'dusun_name' => $this->dusun?->name,
            'commodityName' => (string) $this->commodity_name,
            'commodity_name' => (string) $this->commodity_name,
            'farmerGroup' => (string) $this->farmer_group,
            'farmer_group' => (string) $this->farmer_group,
            'year' => (int) $this->year,
            'volumeTonnes' => (float) $this->volume_tonnes,
            'volume_tonnes' => (float) $this->volume_tonnes,
            'createdAt' => $this->created_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
