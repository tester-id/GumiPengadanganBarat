<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Product extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'products';

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'umkm_id',
        'product_name',
        'price',
        'image_url',
        'description',
        'category',
        'is_available',
        'status',
    ];

    protected $casts = [
        'price' => 'float',
        'is_available' => 'boolean',
    ];

    public function umkm(): BelongsTo
    {
        return $this->belongsTo(UmkmCommodity::class, 'umkm_id');
    }

    public function scopePublished($query)
    {
        return $query->where('status', 'PUBLISHED');
    }

    public function scopeAvailable($query)
    {
        return $query->where('is_available', true);
    }
}
