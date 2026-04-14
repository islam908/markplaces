<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Services\ProductService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function __construct(private ProductService $productService)
    {
    }

    /**
     * GET /api/v1/admin/products
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only([
            'category_id', 'city_id', 'search', 'seller_id',
            'is_sold', 'is_featured', 'sort_by', 'sort_dir',
        ]);
        $filters['show_all'] = true;

        $products = $this->productService->list($filters, $request->input('per_page', 15));

        return $this->paginated(
            $products->through(fn($p) => new ProductResource($p)),
            'تم جلب المنتجات'
        );
    }

    /**
     * PUT /api/v1/admin/products/{product}/feature
     */
    public function toggleFeature(Product $product): JsonResponse
    {
        $product->update(['is_featured' => !$product->is_featured]);

        return $this->success(
            new ProductResource($product->fresh()->load(['seller', 'category', 'city', 'images'])),
            $product->fresh()->is_featured ? 'تم تمييز المنتج' : 'تم إلغاء تمييز المنتج'
        );
    }

    /**
     * DELETE /api/v1/admin/products/{product}
     */
    public function destroy(Request $request, Product $product): JsonResponse
    {
        $reason = $request->input('reason', 'other');

        $this->productService->delete($product, $reason);

        return $this->success(null, 'تم حذف المنتج');
    }
}
