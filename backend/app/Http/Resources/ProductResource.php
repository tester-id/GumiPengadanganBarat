<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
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
            'umkmId' => (string) $this->umkm_id,
            'umkm_id' => (string) $this->umkm_id,
            'productName' => (string) $this->product_name,
            'product_name' => (string) $this->product_name,
            'price' => (float) $this->price,
            'status' => (string) $this->status,
            'imageUrl' => $this->image_url ? (string) $this->image_url : null,
            'image_url' => $this->image_url ? (string) $this->image_url : null,
            'description' => $this->description ? (string) $this->description : null,
            'category' => $this->category ? (string) $this->category : null,
            'isAvailable' => (bool) $this->is_available,
            'is_available' => (bool) $this->is_available,
            'umkm' => new UmkmResource($this->whenLoaded('umkm')),
            'createdAt' => $this->created_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
