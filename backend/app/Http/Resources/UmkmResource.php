<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UmkmResource extends JsonResource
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
            'slug' => (string) $this->slug,
            'name' => (string) $this->name,
            'category' => (string) $this->category,
            'status' => (string) $this->status,
            'ownerName' => (string) $this->owner_name,
            'owner_name' => (string) $this->owner_name,
            'phoneNumber' => (string) $this->phone_number,
            'phone_number' => (string) $this->phone_number,
            'latitude' => (float) $this->latitude,
            'longitude' => (float) $this->longitude,
            'description' => $this->description ? (string) $this->description : null,
            'address' => $this->address ? (string) $this->address : null,
            'galleryImages' => is_array($this->gallery_images) ? $this->gallery_images : [],
            'gallery_images' => is_array($this->gallery_images) ? $this->gallery_images : [],
            'socialLinks' => is_array($this->social_links) ? $this->social_links : [],
            'social_links' => is_array($this->social_links) ? $this->social_links : [],
            'videoUrl' => $this->video_url ? (string) $this->video_url : null,
            'video_url' => $this->video_url ? (string) $this->video_url : null,
            'establishedYear' => $this->established_year ? (int) $this->established_year : null,
            'established_year' => $this->established_year ? (int) $this->established_year : null,
            'operatingHours' => $this->operating_hours ? (string) $this->operating_hours : null,
            'operating_hours' => $this->operating_hours ? (string) $this->operating_hours : null,
            'googleMapsUrl' => $this->google_maps_url ? (string) $this->google_maps_url : null,
            'google_maps_url' => $this->google_maps_url ? (string) $this->google_maps_url : null,
            'ownerId' => $this->owner_id ? (string) $this->owner_id : null,
            'owner_id' => $this->owner_id ? (string) $this->owner_id : null,
            'products' => ProductResource::collection($this->whenLoaded('products')),
            'createdAt' => $this->created_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
