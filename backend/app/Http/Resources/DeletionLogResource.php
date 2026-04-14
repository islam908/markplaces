<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DeletionLogResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'productId' => (string) $this->product_id,
            'productTitle' => $this->product_title,
            'productPrice' => (float) $this->product_price,
            'sellerId' => (string) $this->seller_id,
            'sellerName' => $this->seller_name,
            'reason' => $this->reason,
            'deletedAt' => $this->created_at->toISOString(),
        ];
    }
}
