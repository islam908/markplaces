<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Product\StoreProductRequest;
use App\Http\Requests\Product\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Services\ProductService;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function __construct(
        private ProductService $productService,
        private NotificationService $notificationService,
    ) {
    }

    /**
     * GET /api/v1/products
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only([
            'category_id', 'category_slug', 'city_id', 'city_slug',
            'search', 'seller_id', 'is_sold', 'is_featured',
            'sort_by', 'sort_dir',
        ]);

        // Resolve "me" to current user id (attempt auth from Bearer token)
        if (isset($filters['seller_id']) && $filters['seller_id'] === 'me') {
            $user = auth('sanctum')->user();
            if ($user) {
                $filters['seller_id'] = $user->id;
                $filters['show_all'] = true; // show sold items too for own listings
            } else {
                return $this->unauthorized();
            }
        }

        $products = $this->productService->list($filters, $request->input('per_page', 15));

        return $this->paginated(
            $products->through(fn($p) => new ProductResource($p)),
            'تم جلب المنتجات'
        );
    }

    /**
     * GET /api/v1/products/{id}
     */
    public function show(int $id, Request $request): JsonResponse
    {
        $product = $this->productService->find($id);

        if (!$product) {
            return $this->notFound('المنتج غير موجود');
        }

        // Unique view tracking
        $userId = auth('sanctum')->id();
        $ip = $request->ip();
        $product->recordView($userId, $ip);

        // Notify seller on view milestones
        $viewer = auth('sanctum')->user();
        if ($viewer) {
            $this->notificationService->notifyProductViewed($product, $viewer);
        }

        return $this->success(new ProductResource($product));
    }

    /**
     * POST /api/v1/products
     */
    public function store(StoreProductRequest $request): JsonResponse
    {
        try {
            $data = $request->validated();
            $data['seller_id'] = $request->user()->id;

            $images = $request->file('images', []);
            $video  = $request->file('video');
            unset($data['images'], $data['video']);

            // Guard against PHP silently dropping files when post_max_size exceeded
            if (empty($images) && $request->hasFile('images')) {
                return $this->error('فشل في رفع الصور. يرجى تقليل حجم أو عدد الملفات', 422);
            }

            $product = $this->productService->create($data, $images, $video);

            return $this->created(new ProductResource($product), 'تم إنشاء المنتج بنجاح');
        } catch (\Illuminate\Validation\ValidationException $e) {
            throw $e; // Re-throw validation exceptions to be handled by Handler
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Product creation failed', [
                'user_id' => $request->user()->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            return $this->error('فشل في إنشاء المنتج: ' . $e->getMessage(), 500);
        }
    }

    /**
     * PUT /api/v1/products/{product}
     */
    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        // Authorization: owner or admin
        if ($product->seller_id !== $request->user()->id && !$request->user()->isAdmin()) {
            return $this->forbidden();
        }

        try {
            $data = $request->validated();
            $newImages = $request->file('new_images', []);
            $video     = $request->file('video');
            $removeImageIds = $data['remove_image_ids'] ?? [];
            $removeVideo    = filter_var($data['remove_video'] ?? false, FILTER_VALIDATE_BOOLEAN);
            unset($data['new_images'], $data['remove_image_ids'], $data['video'], $data['remove_video']);

            $product = $this->productService->update($product, $data, $newImages, $removeImageIds, $video, $removeVideo);

            return $this->success(new ProductResource($product), 'تم تحديث المنتج');
        } catch (\Illuminate\Validation\ValidationException $e) {
            throw $e;
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Product update failed', [
                'product_id' => $product->id,
                'user_id' => $request->user()->id,
                'error' => $e->getMessage(),
            ]);
            return $this->error('فشل في تحديث المنتج: ' . $e->getMessage(), 500);
        }
    }

    /**
     * DELETE /api/v1/products/{product}
     */
    public function destroy(Request $request, Product $product): JsonResponse
    {
        // Authorization: owner or admin
        if ($product->seller_id !== $request->user()->id && !$request->user()->isAdmin()) {
            return $this->forbidden();
        }

        $reason = $request->input('reason', 'other');

        $this->productService->delete($product, $reason);

        return $this->success(null, 'تم حذف المنتج');
    }

    /**
     * POST /api/v1/products/{product}/like
     */
    public function toggleLike(Request $request, Product $product): JsonResponse
    {
        $liked = $this->productService->toggleLike($product, $request->user()->id);

        return $this->success(
            ['liked' => $liked],
            $liked ? 'تم الإعجاب' : 'تم إزالة الإعجاب'
        );
    }

    /**
     * POST /api/v1/products/{product}/mark-sold
     */
    public function markAsSold(Request $request, Product $product): JsonResponse
    {
        if ($product->seller_id !== $request->user()->id && !$request->user()->isAdmin()) {
            return $this->forbidden();
        }

        $product = $this->productService->markAsSold($product);

        return $this->success(new ProductResource($product), 'تم تحديد المنتج كمباع');
    }

    /**
     * POST /api/v1/products/{product}/bump
     */
    public function bump(Request $request, Product $product): JsonResponse
    {
        if ($product->seller_id !== $request->user()->id) {
            return $this->forbidden();
        }

        try {
            $product = $this->productService->bump($product);
        } catch (\RuntimeException $e) {
            return $this->error($e->getMessage(), 429);
        }

        return $this->success(new ProductResource($product), 'تم تحديث الإعلان بنجاح');
    }

    /**
     * POST /api/v1/products/{product}/share
     */
    public function share(Request $request, Product $product): JsonResponse
    {
        $userId = auth('sanctum')->id();
        $ip = $request->ip();
        $method = $request->input('method', 'link');
        $product->recordShare($userId, $ip, $method);

        // Notify seller of the share
        $sharer = auth('sanctum')->user();
        if ($sharer) {
            $this->notificationService->notifyProductShared($product, $sharer);
        }

        return $this->success(['shareCount' => $product->fresh()->share_count]);
    }

    /**
     * GET /api/v1/products/liked
     */
    public function liked(Request $request): JsonResponse
    {
        $products = $request->user()
            ->likedProducts()
            ->with(['seller', 'category', 'city', 'images'])
            ->withCount('likes')
            ->paginate($request->input('per_page', 15));

        return $this->paginated(
            $products->through(fn($p) => new ProductResource($p)),
            'المنتجات المفضلة'
        );
    }
}
