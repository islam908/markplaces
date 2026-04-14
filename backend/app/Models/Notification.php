<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Notification extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'is_broadcast',
        'type',
        'related_id',
        'title',
        'message',
        'sent_by',
        'read_at',
    ];

    protected $casts = [
        'is_broadcast' => 'boolean',
        'read_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sent_by');
    }

    /**
     * Users who have dismissed this notification.
     */
    public function dismissedBy(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'notification_dismissals')
            ->withTimestamps();
    }

    public function scopeUnread($query)
    {
        return $query->whereNull('read_at');
    }

    /**
     * Scope: notifications for a user, excluding dismissed broadcasts.
     */
    public function scopeForUser($query, int $userId)
    {
        return $query->where(function ($q) use ($userId) {
            $q->where('user_id', $userId)
              ->orWhere(function ($bq) use ($userId) {
                  $bq->where('is_broadcast', true)
                     ->whereDoesntHave('dismissedBy', function ($dq) use ($userId) {
                         $dq->where('users.id', $userId);
                     });
              });
        });
    }

    public function markAsRead(): void
    {
        $this->update(['read_at' => now()]);
    }
}
