<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'seller_id',
        'category_id',
        'city_id',
        'title',
        'description',
        'price',
        'location',
        'district',
        'contact_phone',
        'is_featured',
        'is_sold',
        'video_url',
        'video_path',
        'dimension_length',
        'dimension_width',
        'dimension_height',
        'view_count',
        'share_count',
        'last_bump_date',
        'published_at',
        'expires_at',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'is_featured' => 'boolean',
        'is_sold' => 'boolean',
        'dimension_length' => 'decimal:2',
        'dimension_width' => 'decimal:2',
        'dimension_height' => 'decimal:2',
        'view_count' => 'integer',
        'share_count' => 'integer',
        'last_bump_date' => 'datetime',
        'published_at' => 'datetime',
        'expires_at' => 'datetime',
    ];

    // ── Relationships ──────────────────────────────────────────

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }

    public function primaryImage()
    {
        return $this->hasOne(ProductImage::class)->where('is_primary', true);
    }

    public function likes()
    {
        return $this->belongsToMany(User::class, 'product_likes')->withTimestamps();
    }

    public function chats(): HasMany
    {
        return $this->hasMany(Chat::class);
    }

    public function deletionLogs(): HasMany
    {
        return $this->hasMany(DeletionLog::class);
    }

    // ── Scopes ─────────────────────────────────────────────────

    public function scopeAvailable($query)
    {
        return $query->where('is_sold', false)
            ->whereNotNull('published_at')
            ->where(function ($q) {
                $q->whereNull('expires_at')
                  ->orWhere('expires_at', '>', now());
            });
    }

    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    public function scopeByCategory($query, $categoryId)
    {
        return $query->where('category_id', $categoryId);
    }

    public function scopeByCity($query, $cityId)
    {
        return $query->where('city_id', $cityId);
    }

    public function scopeSearch($query, string $term)
    {
        return $query->where(function ($q) use ($term) {
            $q->where('title', 'like', "%{$term}%")
              ->orWhere('description', 'like', "%{$term}%")
              ->orWhere('location', 'like', "%{$term}%");
        });
    }

    public function views(): HasMany
    {
        return $this->hasMany(ProductView::class);
    }

    public function shares(): HasMany
    {
        return $this->hasMany(ProductShare::class);
    }

    // ── Helpers ────────────────────────────────────────────────

    /**
     * Record a unique view for this product (per user or per IP for guests).
     * Returns true if a NEW unique view was recorded.
     */
    public function recordView(?int $userId, ?string $ip): bool
    {
        try {
            if ($userId) {
                if ($this->views()->where('user_id', $userId)->exists()) {
                    return false;
                }
                $this->views()->create(['user_id' => $userId]);
            } else {
                if (!$ip || $this->views()->where('ip_address', $ip)->whereNull('user_id')->exists()) {
                    return false;
                }
                $this->views()->create(['ip_address' => $ip]);
            }
            $this->increment('view_count');
            return true;
        } catch (\Illuminate\Database\QueryException $e) {
            // Duplicate entry — already tracked, ignore
            return false;
        }
    }

    /**
     * Record a unique share for this product (per user or per IP for guests).
     * Returns true if a NEW unique share was recorded.
     */
    public function recordShare(?int $userId, ?string $ip, string $method = 'link'): bool
    {
        try {
            if ($userId) {
                if ($this->shares()->where('user_id', $userId)->exists()) {
                    return false;
                }
                $this->shares()->create(['user_id' => $userId, 'method' => $method]);
            } else {
                if (!$ip || $this->shares()->where('ip_address', $ip)->whereNull('user_id')->exists()) {
                    return false;
                }
                $this->shares()->create(['ip_address' => $ip, 'method' => $method]);
            }
            $this->increment('share_count');
            return true;
        } catch (\Illuminate\Database\QueryException $e) {
            return false;
        }
    }

    public function getDimensionsAttribute(): ?array
    {
        if (!$this->dimension_length && !$this->dimension_width && !$this->dimension_height) {
            return null;
        }

        return [
            'length' => $this->dimension_length,
            'width' => $this->dimension_width,
            'height' => $this->dimension_height,
        ];
    }

    public function getLikesCountAttribute(): int
    {
        return $this->likes()->count();
    }
}
