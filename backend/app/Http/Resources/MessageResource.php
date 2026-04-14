<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MessageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'senderId' => (string) $this->sender_id,
            'senderName' => $this->sender->name ?? '',
            'senderUsername' => $this->sender->username ?? '',
            'senderAvatar' => $this->sender?->avatar ? asset('storage/' . $this->sender->avatar) : null,
            'text' => $this->text,
            'timestamp' => $this->created_at?->toISOString(),
            'isRead' => $this->is_read,
            'readAt' => $this->read_at?->toISOString(),
            'isSystemMessage' => $this->is_system_message,
        ];
    }
}
