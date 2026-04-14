<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\PublicUserResource;
use App\Http\Resources\ProductResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SellerController extends Controller
{
    /**
     * GET /api/v1/sellers/{id}
     * Show a public seller profile.
     */
    public function show(int $id): JsonResponse
    {
        $seller = User::withCount('products')->find($id);

        if (!$seller) {
            return $this->notFound('المستخدم غير موجود');
        }

        return $this->success(new PublicUserResource($seller));
    }

    /**
     * GET /api/v1/sellers/{id}/products
     * List seller's available products.
     */
    public function products(Request $request, int $id): JsonResponse
    {
        $seller = User::find($id);

        if (!$seller) {
            return $this->notFound('المستخدم غير موجود');
        }

        $products = $seller->products()
            ->available()
            ->with(['seller', 'category', 'city', 'images'])
            ->withCount('likes')
            ->orderByDesc('created_at')
            ->paginate($request->input('per_page', 15));

        return $this->paginated(
            $products->through(fn($p) => new ProductResource($p)),
            'منتجات البائع'
        );
    }
}
