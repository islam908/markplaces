<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\DeletionLogResource;
use App\Models\DeletionLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DeletionLogController extends Controller
{
    /**
     * GET /api/v1/admin/deletion-logs
     */
    public function index(Request $request): JsonResponse
    {
        $query = DeletionLog::orderByDesc('created_at');

        if ($request->has('reason')) {
            $query->where('reason', $request->input('reason'));
        }

        $logs = $query->paginate($request->input('per_page', 15));

        return $this->paginated(
            $logs->through(fn($l) => new DeletionLogResource($l)),
            'تم جلب سجلات الحذف'
        );
    }

    /**
     * GET /api/v1/admin/deletion-logs/stats
     */
    public function stats(): JsonResponse
    {
        $stats = [
            'total' => DeletionLog::count(),
            'sold_platform' => DeletionLog::where('reason', 'sold_platform')->count(),
            'sold_external' => DeletionLog::where('reason', 'sold_external')->count(),
            'changed_mind' => DeletionLog::where('reason', 'changed_mind')->count(),
            'other' => DeletionLog::where('reason', 'other')->count(),
        ];

        return $this->success($stats);
    }
}
