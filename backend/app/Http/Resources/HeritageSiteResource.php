<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class HeritageSiteResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $siteOrigin = rtrim(config('app.url', 'https://gumipengadanganbarat.my.id'), '/');
        $qrCodeValue = "{$siteOrigin}/histories/{$this->slug}";

        $imageUrl = $this->image_url ? (string) $this->image_url : null;
        $rawGallery = is_array($this->gallery_images)
            ? array_values(array_filter($this->gallery_images, fn ($url) => is_string($url) && trim($url) !== ''))
            : [];

        if (!empty($rawGallery)) {
            $galleryImages = $rawGallery;
            if ($imageUrl && !in_array($imageUrl, $galleryImages, true)) {
                array_unshift($galleryImages, $imageUrl);
            }
        } else {
            $galleryImages = $imageUrl ? [$imageUrl] : [];
        }

        $resolvedImageUrl = $imageUrl ?? ($galleryImages[0] ?? null);

        return [
            'id' => (string) $this->id,
            'slug' => (string) $this->slug,
            'name' => (string) $this->name,
            'category' => 'HERITAGE',
            'subcategory' => (string) $this->subcategory,
            'orderInTrail' => (int) $this->order_in_trail,
            'order_in_trail' => (int) $this->order_in_trail,
            'latitude' => (float) $this->latitude,
            'longitude' => (float) $this->longitude,
            'address' => (string) $this->address,
            'shortDesc' => (string) $this->short_desc,
            'short_desc' => (string) $this->short_desc,
            'shortDescription' => (string) $this->short_desc,
            'fullNarrative' => (string) $this->full_narrative,
            'full_narrative' => (string) $this->full_narrative,
            'historicalHighlights' => [],
            'keyArtifactsOrRelics' => [],
            'googleMapsUrl' => (string) $this->google_maps_url,
            'google_maps_url' => (string) $this->google_maps_url,
            'imageUrl' => $resolvedImageUrl,
            'image_url' => $resolvedImageUrl,
            'galleryImages' => $galleryImages,
            'gallery_images' => $galleryImages,
            'videoUrl' => $this->video_url ? (string) $this->video_url : null,
            'video_url' => $this->video_url ? (string) $this->video_url : null,
            'qrCodeValue' => $qrCodeValue,
            'status' => (string) $this->status,
            'createdAt' => $this->created_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
