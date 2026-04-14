<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'username' => $this->username,
            'name' => $this->name,
            'email' => $this->email,
            'avatar' => $this->avatar ? asset('storage/' . $this->avatar) : null,
            'phone' => $this->phone,
            'joinDate' => $this->created_at?->toISOString(),
            'isBanned' => (bool) $this->is_banned,
            'isAdmin' => $this->when($this->relationLoaded('roles'), fn() => $this->hasRole('admin')),
            'roles' => $this->when($this->relationLoaded('roles'), fn() => $this->roles->pluck('name')),
            'productsCount' => $this->when(isset($this->products_count), $this->products_count),
        ];
    }
}
