<?php

namespace App\Services;

use App\Models\Chat;
use App\Models\Message;
use Illuminate\Pagination\LengthAwarePaginator;

class ChatService
{
    /**
     * Get chats for a user.
     */
    public function getChatsForUser(int $userId, int $perPage = 20): LengthAwarePaginator
    {
        return Chat::with(['buyer:id,name,username,avatar', 'seller:id,name,username,avatar', 'product:id,title'])
            ->with(['product.images' => fn($q) => $q->where('is_primary', true)])
            ->forUser($userId)
            ->orderByDesc('last_message_at')
            ->paginate($perPage);
    }

    /**
     * Admin: get ALL chats (with optional search by user/product).
     */
    public function getAllChats(?string $search = null, int $perPage = 30): LengthAwarePaginator
    {
        $query = Chat::with(['buyer:id,name,username,avatar', 'seller:id,name,username,avatar', 'product:id,title'])
            ->with(['product.images' => fn($q) => $q->where('is_primary', true)])
            ->where('is_admin_chat', false);

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->whereHas('buyer', fn($bq) => $bq->where('name', 'like', "%{$search}%")->orWhere('username', 'like', "%{$search}%"))
                  ->orWhereHas('seller', fn($sq) => $sq->where('name', 'like', "%{$search}%")->orWhere('username', 'like', "%{$search}%"))
                  ->orWhereHas('product', fn($pq) => $pq->where('title', 'like', "%{$search}%"));
            });
        }

        return $query->orderByDesc('last_message_at')->paginate($perPage);
    }

    /**
     * Get or create a chat between buyer and seller for a product.
     */
    public function getOrCreate(int $productId, int $buyerId, int $sellerId): Chat
    {
        return Chat::firstOrCreate(
            [
                'product_id' => $productId,
                'buyer_id' => $buyerId,
                'seller_id' => $sellerId,
            ]
        );
    }

    /**
     * Get or create an admin-to-user chat (no product required).
     */
    public function getOrCreateAdminChat(int $adminId, int $userId): Chat
    {
        return Chat::firstOrCreate(
            [
                'buyer_id' => $userId,
                'seller_id' => $adminId,
                'is_admin_chat' => true,
            ],
            [
                'product_id' => null,
            ]
        );
    }

    /**
     * Send a message in a chat.
     */
    public function sendMessage(Chat $chat, int $senderId, string $text, bool $isSystem = false): Message
    {
        $message = $chat->messages()->create([
            'sender_id' => $senderId,
            'text' => $text,
            'is_system_message' => $isSystem,
        ]);

        $chat->update([
            'last_message' => $text,
            'last_message_at' => now(),
        ]);

        return $message->load('sender:id,name,username,avatar');
    }

    /**
     * Get messages for a chat.
     */
    public function getMessages(Chat $chat, int $perPage = 50): LengthAwarePaginator
    {
        return $chat->messages()
            ->with('sender:id,name,username,avatar')
            ->orderByDesc('created_at')
            ->paginate($perPage);
    }

    /**
     * Mark messages as read for a user in a chat.
     */
    public function markAsRead(Chat $chat, int $userId): void
    {
        $chat->messages()
            ->where('sender_id', '!=', $userId)
            ->where('is_read', false)
            ->update(['is_read' => true, 'read_at' => now()]);
    }

    /**
     * Delete a single message (admin action).
     */
    public function deleteMessage(Message $message): void
    {
        $chat = $message->chat;
        $message->delete();

        // Update last_message on the chat
        $latest = $chat->messages()->orderByDesc('created_at')->first();
        $chat->update([
            'last_message' => $latest?->text ?? '',
            'last_message_at' => $latest?->created_at ?? $chat->created_at,
        ]);
    }

    /**
     * Delete a chat.
     */
    public function deleteChat(Chat $chat): void
    {
        $chat->messages()->delete();
        $chat->delete();
    }

    /**
     * Get unread count for a user across all chats.
     */
    public function getUnreadCount(int $userId): int
    {
        return Message::whereHas('chat', function ($q) use ($userId) {
            $q->forUser($userId);
        })
            ->where('sender_id', '!=', $userId)
            ->where('is_read', false)
            ->count();
    }

    /**
     * Get total chat count for a user.
     */
    public function getTotalChatCount(int $userId): int
    {
        return Chat::forUser($userId)->count();
    }
}
