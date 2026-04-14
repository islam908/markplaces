<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\Product;
use App\Models\User;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class NotificationService
{
    /**
     * Get notifications for a user (includes broadcasts).
     */
    public function getForUser(int $userId, int $perPage = 20): LengthAwarePaginator
    {
        return Notification::forUser($userId)
            ->with('sender:id,name')
            ->orderByDesc('created_at')
            ->paginate($perPage);
    }

    /**
     * Send notification to a specific user.
     */
    public function sendToUser(int $userId, string $title, string $message, int $sentBy, string $type = 'general', ?int $relatedId = null): Notification
    {
        return Notification::create([
            'user_id' => $userId,
            'is_broadcast' => false,
            'type' => $type,
            'related_id' => $relatedId,
            'title' => $title,
            'message' => $message,
            'sent_by' => $sentBy,
        ]);
    }

    /**
     * Broadcast notification to all users.
     */
    public function broadcast(string $title, string $message, int $sentBy, string $type = 'general', ?int $relatedId = null): Notification
    {
        return Notification::create([
            'user_id' => null,
            'is_broadcast' => true,
            'type' => $type,
            'related_id' => $relatedId,
            'title' => $title,
            'message' => $message,
            'sent_by' => $sentBy,
        ]);
    }

    /**
     * Notify seller when someone likes their product.
     */
    public function notifyProductLiked(Product $product, User $liker): void
    {
        // Don't notify yourself
        if ($product->seller_id === $liker->id) {
            return;
        }

        // Avoid duplicate: don't send if there's already a like notification
        // from this user for this product in the last 24 hours
        $exists = Notification::where('user_id', $product->seller_id)
            ->where('type', 'product_like')
            ->where('related_id', $product->id)
            ->where('sent_by', $liker->id)
            ->where('created_at', '>=', now()->subDay())
            ->exists();

        if ($exists) {
            return;
        }

        $this->sendToUser(
            $product->seller_id,
            'إعجاب جديد ❤️',
            "أعجب {$liker->name} بإعلانك \"{$product->title}\"",
            $liker->id,
            'product_like',
            $product->id
        );
    }

    /**
     * Notify seller when someone shares their product.
     */
    public function notifyProductShared(Product $product, ?User $sharer): void
    {
        if (!$sharer || $product->seller_id === $sharer->id) {
            return;
        }

        $exists = Notification::where('user_id', $product->seller_id)
            ->where('type', 'product_share')
            ->where('related_id', $product->id)
            ->where('sent_by', $sharer->id)
            ->where('created_at', '>=', now()->subDay())
            ->exists();

        if ($exists) {
            return;
        }

        $this->sendToUser(
            $product->seller_id,
            'مشاركة جديدة 🔗',
            "شارك {$sharer->name} إعلانك \"{$product->title}\"",
            $sharer->id,
            'product_share',
            $product->id
        );
    }

    /**
     * Notify seller when product views reach powers of 10 (10, 100, 1000, 10000, ...).
     */
    public function notifyProductViewed(Product $product, User $viewer): void
    {
        if ($product->seller_id === $viewer->id) {
            return;
        }

        $viewCount = $product->view_count;

        // Only notify on powers of 10: 10, 100, 1000, 10000, ...
        if ($viewCount < 10 || !$this->isPowerOfTen($viewCount)) {
            return;
        }

        $this->sendToUser(
            $product->seller_id,
            "مشاهدات جديدة 👁️",
            "وصل إعلانك \"{$product->title}\" إلى {$viewCount} مشاهدة!",
            $viewer->id,
            'product_view_milestone',
            $product->id
        );
    }

    /**
     * Notify users who liked or shared a product when it gets bumped (refreshed).
     */
    public function notifyProductBumped(Product $product): void
    {
        $sellerId = $product->seller_id;
        $productTitle = $product->title;
        $productId = $product->id;

        // Collect unique user IDs from likes and shares (exclude the seller)
        $likerIds = $product->likes()->where('users.id', '!=', $sellerId)->pluck('users.id');
        $sharerIds = $product->shares()->whereNotNull('user_id')->where('user_id', '!=', $sellerId)->pluck('user_id');

        $userIds = $likerIds->merge($sharerIds)->unique();

        foreach ($userIds as $userId) {
            $this->sendToUser(
                $userId,
                'تم تحديث إعلان 🔄',
                "تم تحديث الإعلان \"{$productTitle}\" الذي قمت بمشاركته أو إضافته للمفضلة.",
                $sellerId,
                'product_bumped',
                $productId
            );
        }
    }

    /**
     * Mark notification as read.
     */
    public function markAsRead(Notification $notification): void
    {
        $notification->markAsRead();
    }

    /**
     * Mark all user notifications as read.
     */
    public function markAllAsRead(int $userId): void
    {
        Notification::forUser($userId)->unread()->update(['read_at' => now()]);
    }

    /**
     * Delete a single notification for a user.
     */
    public function delete(Notification $notification, int $userId): bool
    {
        // For broadcast notifications: dismiss for this user only (don't delete the row)
        if ($notification->is_broadcast) {
            DB::table('notification_dismissals')->insertOrIgnore([
                'user_id' => $userId,
                'notification_id' => $notification->id,
                'created_at' => now(),
            ]);
            return true;
        }

        // For personal notifications, only the owner can delete
        if ($notification->user_id !== $userId) {
            return false;
        }

        $notification->delete();
        return true;
    }

    /**
     * Delete all notifications for a user.
     */
    public function deleteAll(int $userId): int
    {
        // Delete personal (non-broadcast) notifications
        $count = Notification::where('user_id', $userId)->delete();

        // Dismiss all current broadcast notifications for this user
        $broadcastIds = Notification::where('is_broadcast', true)
            ->whereDoesntHave('dismissedBy', function ($q) use ($userId) {
                $q->where('users.id', $userId);
            })
            ->pluck('id');

        if ($broadcastIds->isNotEmpty()) {
            $rows = $broadcastIds->map(fn($id) => [
                'user_id' => $userId,
                'notification_id' => $id,
                'created_at' => now(),
            ])->all();
            DB::table('notification_dismissals')->insertOrIgnore($rows);
            $count += $broadcastIds->count();
        }

        return $count;
    }

    /**
     * Delete read notifications for a user.
     */
    public function deleteRead(int $userId): int
    {
        // Delete read personal notifications
        $count = Notification::where('user_id', $userId)
            ->whereNotNull('read_at')
            ->delete();

        // Dismiss read broadcast notifications for this user
        $readBroadcastIds = Notification::where('is_broadcast', true)
            ->whereNotNull('read_at')
            ->whereDoesntHave('dismissedBy', function ($q) use ($userId) {
                $q->where('users.id', $userId);
            })
            ->pluck('id');

        if ($readBroadcastIds->isNotEmpty()) {
            $rows = $readBroadcastIds->map(fn($id) => [
                'user_id' => $userId,
                'notification_id' => $id,
                'created_at' => now(),
            ])->all();
            DB::table('notification_dismissals')->insertOrIgnore($rows);
            $count += $readBroadcastIds->count();
        }

        return $count;
    }

    /**
     * Get unread count.
     */
    public function getUnreadCount(int $userId): int
    {
        return Notification::forUser($userId)->unread()->count();
    }

    /**
     * Check if a number is a power of 10.
     */
    private function isPowerOfTen(int $number): bool
    {
        if ($number <= 0) {
            return false;
        }

        while ($number % 10 === 0) {
            $number /= 10;
        }

        return $number === 1;
    }
}
