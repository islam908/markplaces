<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ChatResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $userId = auth('sanctum')->id();

        $participants = [
            [
                'id' => (string) $this->buyer->id,
                'name' => $this->buyer->name,
                'username' => $this->buyer->username,
                'avatar' => $this->buyer->avatar ? asset('storage/' . $this->buyer->avatar) : null,
            ],
        ];

        // For admin chats, show "إدارة المنصة" instead of seller personal info
        if ($this->is_admin_chat) {
            $participants[] = [
                'id' => (string) $this->seller->id,
                'name' => 'إدارة المنصة',
                'username' => 'admin',
                'avatar' => null,
                'isAdmin' => true,
            ];
        } else {
            $participants[] = [
                'id' => (string) $this->seller->id,
                'name' => $this->seller->name,
                'username' => $this->seller->username,
                'avatar' => $this->seller->avatar ? asset('storage/' . $this->seller->avatar) : null,
            ];
        }

        return [
            'id' => (string) $this->id,
            'participants' => $participants,
            'productId' => $this->product_id ? (string) $this->product_id : '',
            'productTitle' => $this->is_admin_chat ? 'رسالة من إدارة المنصة' : ($this->product->title ?? ''),
            'productImage' => ($this->product && $this->product->images->first())
                ? asset('storage/' . $this->product->images->first()->path)
                : null,
            'lastMessage' => $this->last_message,
            'lastMessageTime' => $this->last_message_at?->toISOString(),
            'unreadCount' => $this->unreadMessagesFor($userId ?? 0),
            'isClosed' => $this->is_closed,
            'isAdminChat' => $this->is_admin_chat,
        ];
    }
}
