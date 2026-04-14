<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\User;
use App\Models\Complaint;
use App\Models\DeletionLog;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    /**
     * GET /api/v1/admin/dashboard
     */
    public function index(): JsonResponse
    {
        $stats = [
            'users' => [
                'total' => User::count(),
                'active' => User::where('is_banned', false)->count(),
                'banned' => User::where('is_banned', true)->count(),
                'new_today' => User::whereDate('created_at', today())->count(),
            ],
            'products' => [
                'total' => Product::count(),
                'active' => Product::available()->count(),
                'sold' => Product::where('is_sold', true)->count(),
                'featured' => Product::featured()->count(),
                'deleted' => Product::onlyTrashed()->count(),
            ],
            'complaints' => [
                'total' => Complaint::count(),
                'pending' => Complaint::pending()->count(),
                'resolved' => Complaint::resolved()->count(),
            ],
            'deletion_logs' => [
                'total' => DeletionLog::count(),
                'sold_platform' => DeletionLog::where('reason', 'sold_platform')->count(),
                'sold_external' => DeletionLog::where('reason', 'sold_external')->count(),
            ],
        ];

        return $this->success($stats, 'إحصائيات لوحة التحكم');
    }
}
