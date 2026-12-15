<?php

namespace App\Models;

use App\Casts\PgTextArray;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class UmkmCommodity extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'umkm_commodities';

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'slug',
        'name',
        'category',
        'status',
        'owner_name',
        'phone_number',
        'latitude',
        'longitude',
        'description',
        'address',
        'owner_id',
        'gallery_images',
        'video_url',
        'social_links',
        'established_year',
        'operating_hours',
        'google_maps_url',
    ];

    protected $casts = [
        'latitude' => 'float',
        'longitude' => 'float',
        'established_year' => 'integer',
        'gallery_images' => PgTextArray::class,
        'social_links' => 'array',
    ];

    protected static function booted(): void
    {
        static::creating(function (UmkmCommodity $model) {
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
            if (!isset($model->social_links)) {
                $model->social_links = [];
            }
        });
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class, 'umkm_id');
    }

    public function scopePublished($query)
    {
        return $query->where('status', 'PUBLISHED');
    }

    public function scopeDraft($query)
    {
        return $query->where('status', 'DRAFT');
    }

    public function scopeArchived($query)
    {
        return $query->where('status', 'ARCHIVED');
    }

    public function scopeByCategory($query, ?string $category)
    {
        if ($category && $category !== 'ALL') {
            return $query->where('category', $category);
        }
        return $query;
    }
}
