<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\CityResource;
use App\Models\Category;
use App\Models\City;
use Illuminate\Http\JsonResponse;

class LookupController extends Controller
{
    /**
     * GET /api/v1/categories
     */
    public function categories(): JsonResponse
    {
        $categories = Category::active()
            ->withCount('products')
            ->orderBy('sort_order')
            ->get();

        return $this->success(CategoryResource::collection($categories));
    }

    /**
     * GET /api/v1/cities
     */
    public function cities(): JsonResponse
    {
        $cities = City::active()->orderBy('name')->get();

        return $this->success(CityResource::collection($cities));
    }
}
