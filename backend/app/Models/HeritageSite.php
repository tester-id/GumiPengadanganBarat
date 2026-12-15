<?php

namespace App\Models;

use App\Casts\PgTextArray;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class HeritageSite extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'heritage_sites';

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'slug',
        'name',
        'subcategory',
        'order_in_trail',
        'latitude',
        'longitude',
        'address',
        'short_desc',
        'full_narrative',
        'google_maps_url',
        'image_url',
        'gallery_images',
        'video_url',
        'status',
    ];

    protected $casts = [
        'order_in_trail' => 'integer',
        'latitude' => 'float',
        'longitude' => 'float',
        'gallery_images' => PgTextArray::class,
    ];

    protected static function booted(): void
    {
        static::creating(function (HeritageSite $model) {
            if (empty($model->slug)) {
                $baseSlug = Str::slug($model->name);
                $slug = $baseSlug;
                $counter = 1;
                while (static::where('slug', $slug)->exists()) {
                    $slug = "{$baseSlug}-" . (++$counter);
                }
                $model->slug = $slug;
            }
            if (!isset($model->gallery_images)) {
                $model->gallery_images = [];
            }
        });
    }

    public function scopePublished($query)
    {
        return $query->where('status', 'PUBLISHED');
    }

    public function scopeOrdered($query)
    {
        return $query->orderBy('order_in_trail', 'asc');
    }
}
