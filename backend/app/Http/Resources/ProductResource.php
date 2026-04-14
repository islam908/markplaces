<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'title' => $this->title,
            'price' => (float) $this->price,
            'category' => $this->when($this->relationLoaded('category'), fn() => $this->category->slug),
            'categoryName' => $this->when($this->relationLoaded('category'), fn() => $this->category->name),
            'categoryId' => $this->category_id,
            'images' => $this->when($this->relationLoaded('images'), function () {
                return $this->images->map(fn($img) => [
                    'id'    => $img->id,
                    'url'   => asset('storage/' . $img->path),
                    'thumb' => $img->thumb_path ? asset('storage/' . $img->thumb_path) : asset('storage/' . $img->path),
                    'size'  => $img->file_size,
                    'mime'  => $img->mime_type,
                ])->toArray();
            }),
            'description' => $this->description,
            'location' => $this->location,
            'district' => $this->district,
            'contactPhone' => $this->contact_phone,
            'sellerId' => (string) $this->seller_id,
            'seller' => new UserResource($this->whenLoaded('seller')),
            'cityId' => $this->city_id,
            'cityName' => $this->when($this->relationLoaded('city'), fn() => $this->city->name),
            'citySlug' => $this->when($this->relationLoaded('city'), fn() => $this->city->slug),
            'publishedDate' => $this->published_at?->toISOString(),
            'isFeatured' => $this->is_featured,
            'isSold' => $this->is_sold,
            'dimensions' => $this->dimensions,
            'videoUrl' => $this->video_path ? asset('storage/' . $this->video_path) : $this->video_url,
            'lastBumpDate' => $this->last_bump_date?->toISOString(),
            'expiresAt' => $this->expires_at?->toISOString(),
            'viewCount' => $this->view_count,
            'shareCount' => $this->share_count,
            'likesCount' => $this->when(isset($this->likes_count), $this->likes_count),
            'isLiked' => $this->when(
                auth('sanctum')->check(),
                fn() => $this->likes->contains('id', auth('sanctum')->id())
            ),
        ];
    }
}
