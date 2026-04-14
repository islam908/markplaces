<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NotificationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'userId' => $this->user_id ? (string) $this->user_id : 'all',
            'type' => $this->type ?? 'general',
            'relatedId' => $this->related_id ? (string) $this->related_id : null,
            'title' => $this->title,
            'message' => $this->message,
            'sentAt' => $this->created_at->toISOString(),
            'sentBy' => $this->type === 'admin_message' ? 'إدارة المنصة' : ($this->sender?->name ?? 'النظام'),
            'isRead' => !is_null($this->read_at),
            'isBroadcast' => $this->is_broadcast,
        ];
    }
}
