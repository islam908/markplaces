<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PublicUserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'username' => $this->username,
            'name' => $this->name,
            'avatar' => $this->avatar ? asset('storage/' . $this->avatar) : null,
            'joinDate' => $this->created_at->toISOString(),
            'productsCount' => $this->when(isset($this->products_count), $this->products_count),
        ];
    }
}
