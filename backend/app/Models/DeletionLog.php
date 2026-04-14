<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DeletionLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_id',
        'product_title',
        'product_price',
        'seller_id',
        'seller_name',
        'reason',
    ];

    protected $casts = [
        'product_price' => 'decimal:2',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class)->withTrashed();
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id');
    }
}
