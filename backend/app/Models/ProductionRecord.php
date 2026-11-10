<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductionRecord extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'production_records';

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'dusun_id',
        'commodity_name',
        'farmer_group',
        'year',
        'volume_tonnes',
    ];

    protected $casts = [
        'year' => 'integer',
        'volume_tonnes' => 'float',
    ];

    public function dusun(): BelongsTo
    {
        return $this->belongsTo(Dusun::class, 'dusun_id');
    }
}
