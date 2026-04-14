<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SiteVisit extends Model
{
    public $timestamps = false;

    protected $fillable = ['user_id', 'ip_address', 'visit_date'];

    protected $casts = [
        'visit_date'  => 'date',
        'created_at'  => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Record a unique site visit for today (per user or per IP for guests).
     * Same pattern as Product::recordView().
     */
    public static function record(?int $userId, ?string $ip): bool
    {
        $today = now()->toDateString();

        try {
            if ($userId) {
                if (static::where('user_id', $userId)->where('visit_date', $today)->exists()) {
                    return false;
                }
                static::create([
                    'user_id'    => $userId,
                    'ip_address' => $ip,
                    'visit_date' => $today,
                ]);
                return true;
            }

            if (!$ip) {
                return false;
            }

            if (static::where('ip_address', $ip)->whereNull('user_id')->where('visit_date', $today)->exists()) {
                return false;
            }

            static::create([
                'ip_address' => $ip,
                'visit_date' => $today,
            ]);
            return true;
        } catch (\Illuminate\Database\QueryException $e) {
            // Duplicate entry — already tracked
            return false;
        }
    }
}
