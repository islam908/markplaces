<?php

namespace App\Services;

use App\Models\Product;
use App\Models\ProductImage;
use App\Models\DeletionLog;
use App\Models\User;
use App\Services\FileUploadService;
use App\Services\NotificationService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\UploadedFile;
use Illuminate\Pagination\LengthAwarePaginator;

class ProductService
{
    public function __construct(
        private FileUploadService $fileUpload,
        private NotificationService $notificationService,
    ) {
    }
    /**
     * List products with filters and pagination.
     */
    public function list(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = Product::with(['seller', 'category', 'city', 'images'])
            ->withCount('likes');

        if (!empty($filters['category_id'])) {
            $query->byCategory($filters['category_id']);
        }

        if (!empty($filters['category_slug'])) {
            $query->whereHas('category', fn($q) => $q->where('slug', $filters['category_slug']));
        }

        if (!empty($filters['city_id'])) {
            $query->byCity($filters['city_id']);
        }

        if (!empty($filters['city_slug'])) {
            $query->whereHas('city', fn($q) => $q->where('slug', $filters['city_slug']));
        }

        if (!empty($filters['search'])) {
            $query->search($filters['search']);
        }

        if (!empty($filters['seller_id'])) {
            $query->where('seller_id', $filters['seller_id']);
        }

        if (isset($filters['is_sold'])) {
            $query->where('is_sold', $filters['is_sold']);
        }

        if (isset($filters['is_featured'])) {
            $query->where('is_featured', $filters['is_featured']);
        }

        // Default: only show published, not sold
        if (!isset($filters['show_all'])) {
            $query->available();
        }

        $sortBy = $filters['sort_by'] ?? 'published_at';
        $sortDir = $filters['sort_dir'] ?? 'desc';
        $query->orderBy($sortBy, $sortDir);

        return $query->paginate($perPage);
    }

    /**
     * Get a single product with all relations.
     */
    public function find(int $id): ?Product
    {
        return Product::with(['seller', 'category', 'city', 'images'])
            ->withCount('likes')
            ->find($id);
    }

    /**
     * Create a new product.
     */
    public function create(array $data, array $images = [], ?UploadedFile $video = null): Product
    {
        $product = DB::transaction(function () use ($data, $images, $video) {
            $data['published_at'] = now();
            $data['expires_at'] = now()->addDays(15);
            $product = Product::create($data);

            if (!empty($images)) {
                $this->uploadImages($product, $images);
            }

            if ($video) {
                $videoPath = $this->fileUpload->uploadProductVideo($video, $product->id);
                $product->update(['video_path' => $videoPath]);
            }

            return $product->load(['seller', 'category', 'city', 'images']);
        });

        // Notify all admins about the new product
        try {
            $admins = User::role('admin')->get();
            $sellerName = $product->seller->name ?? 'بائع';
            foreach ($admins as $admin) {
                $this->notificationService->sendToUser(
                    $admin->id,
                    'إعلان جديد 📦',
                    "نشر {$sellerName} إعلاناً جديداً: \"{$product->title}\" بسعر " . number_format($product->price, 2) . ' د.ج',
                    $product->seller_id,
                    'new_product',
                    $product->id
                );
            }
        } catch (\Throwable $e) {
            Log::warning('Failed to notify admins about new product: ' . $e->getMessage());
        }

        // When total active products reach 10+, send a browse invitation email to customers
        try {
            $activeProductCount = Product::whereNotNull('published_at')
                ->where('is_sold', false)
                ->where(function ($q) {
                    $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
                })
                ->count();

            if ($activeProductCount >= 10 && ($activeProductCount - 1) < 10) {
                $customers = User::role('customer')
                    ->whereNotNull('email')
                    ->get();
                foreach ($customers as $customer) {
                    Mail::to($customer->email)->queue(new \App\Mail\BrowseFurnitureMail($customer, $activeProductCount));
                }
            }
        } catch (\Throwable $e) {
            Log::warning('Failed to send browse furniture email: ' . $e->getMessage());
        }

        return $product;
    }

    /**
     * Update a product.
     */
    public function update(
        Product $product,
        array $data,
        array $newImages = [],
        array $removeImageIds = [],
        ?UploadedFile $video = null,
        bool $removeVideo = false,
    ): Product {
        return DB::transaction(function () use ($product, $data, $newImages, $removeImageIds, $video, $removeVideo) {
            $product->update($data);

            // Remove specified images
            if (!empty($removeImageIds)) {
                $images = ProductImage::where('product_id', $product->id)
                    ->whereIn('id', $removeImageIds)
                    ->get();

                foreach ($images as $image) {
                    $this->fileUpload->deleteFile($image->path, $image->disk);
                    if ($image->thumb_path) {
                        $this->fileUpload->deleteFile($image->thumb_path, $image->disk);
                    }
                    $image->delete();
                }
            }

            // Upload new images
            if (!empty($newImages)) {
                $this->uploadImages($product, $newImages);
            }

            // Handle video
            if ($removeVideo && $product->video_path) {
                $this->fileUpload->deleteFile($product->video_path);
                $product->update(['video_path' => null]);
            }
            if ($video) {
                // Remove old video first
                if ($product->video_path) {
                    $this->fileUpload->deleteFile($product->video_path);
                }
                $videoPath = $this->fileUpload->uploadProductVideo($video, $product->id);
                $product->update(['video_path' => $videoPath]);
            }

            return $product->fresh()->load(['seller', 'category', 'city', 'images']);
        });
    }

    /**
     * Soft-delete a product and create deletion log.
     */
    public function delete(Product $product, string $reason): void
    {
        DB::transaction(function () use ($product, $reason) {
            DeletionLog::create([
                'product_id' => $product->id,
                'product_title' => $product->title,
                'product_price' => $product->price,
                'seller_id' => $product->seller_id,
                'seller_name' => $product->seller->name,
                'reason' => $reason,
            ]);

            $product->delete();
        });
    }

    /**
     * Mark product as sold.
     */
    public function markAsSold(Product $product): Product
    {
        $product->update(['is_sold' => true]);
        return $product->fresh();
    }

    /**
     * Bump a product (move to top).
     * Enforces a 3-day cooldown between bumps.
     *
     * @throws \RuntimeException when cooldown has not passed yet.
     */
    public function bump(Product $product): Product
    {
        // Enforce 3-day cooldown (from last bump, or from published_at if never bumped)
        $reference = $product->last_bump_date ?? $product->published_at;
        if ($reference && $reference->diffInDays(now()) < 3) {
            $nextBumpDate = $reference->copy()->addDays(3);
            $remaining = now()->diffForHumans($nextBumpDate, ['parts' => 2, 'syntax' => \Carbon\CarbonInterface::DIFF_ABSOLUTE]);
            throw new \RuntimeException("يمكنك تحديث الإعلان بعد {$remaining}");
        }

        $product->update([
            'last_bump_date' => now(),
            'published_at' => now(),
            'expires_at' => now()->addDays(15),
        ]);

        // Notify users who liked or shared this product
        $this->notificationService->notifyProductBumped($product);

        return $product->fresh();
    }

    /**
     * Toggle like on a product.
     */
    public function toggleLike(Product $product, int $userId): bool
    {
        $exists = $product->likes()->where('user_id', $userId)->exists();

        if ($exists) {
            $product->likes()->detach($userId);
            return false;
        }

        $product->likes()->attach($userId);

        // Notify seller of the like
        $liker = User::find($userId);
        if ($liker) {
            $this->notificationService->notifyProductLiked($product, $liker);
        }

        return true;
    }

    /**
     * Upload images for a product using FileUploadService.
     */
    private function uploadImages(Product $product, array $images): void
    {
        $existingCount = $product->images()->count();
        $uploaded = 0;

        foreach ($images as $index => $image) {
            if ($image instanceof UploadedFile) {
                try {
                    $result = $this->fileUpload->uploadProductImage($image, $product->id);

                    ProductImage::create([
                        'product_id' => $product->id,
                        'path'       => $result['path'],
                        'thumb_path' => $result['thumb_path'],
                        'disk'       => 'public',
                        'sort_order' => $existingCount + $uploaded,
                        'is_primary' => $existingCount === 0 && $uploaded === 0,
                        'file_size'  => $image->getSize(),
                        'mime_type'  => $image->getMimeType(),
                    ]);
                    $uploaded++;
                } catch (\Throwable $e) {
                    Log::warning('Failed to upload product image', [
                        'product_id' => $product->id,
                        'index' => $index,
                        'original_name' => $image->getClientOriginalName(),
                        'mime' => $image->getMimeType(),
                        'size' => $image->getSize(),
                        'error' => $e->getMessage(),
                    ]);
                    // Continue with remaining images instead of failing entirely
                    continue;
                }
            }
        }
    }
}
