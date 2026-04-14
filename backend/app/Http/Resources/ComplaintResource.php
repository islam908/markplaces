<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ComplaintResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'userId' => (string) $this->user_id,
            'username' => $this->user?->username ?? '',
            'productId' => $this->product_id ? (string) $this->product_id : null,
            'issueType' => $this->issue_type,
            'subject' => $this->subject,
            'message' => $this->message,
            'status' => $this->status,
            'date' => $this->created_at?->toISOString(),
            'adminReply' => $this->admin_reply,
            'repliedAt' => $this->replied_at?->toISOString(),
        ];
    }
}
