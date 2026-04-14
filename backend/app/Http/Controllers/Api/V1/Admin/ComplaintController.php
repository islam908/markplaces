<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ComplaintResource;
use App\Models\Complaint;
use App\Services\ComplaintService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ComplaintController extends Controller
{
    public function __construct(private ComplaintService $complaintService)
    {
    }

    /**
     * GET /api/v1/admin/complaints
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['status', 'issue_type']);
        $complaints = $this->complaintService->list($filters, $request->input('per_page', 15));

        return $this->paginated(
            $complaints->through(fn($c) => new ComplaintResource($c)),
            'تم جلب الشكاوى'
        );
    }

    /**
     * PUT /api/v1/admin/complaints/{complaint}/reply
     */
    public function reply(Request $request, Complaint $complaint): JsonResponse
    {
        $validated = $request->validate([
            'admin_reply' => ['required', 'string', 'max:2000'],
        ]);

        $complaint = $this->complaintService->reply(
            $complaint,
            $request->user()->id,
            $validated['admin_reply']
        );

        return $this->success(new ComplaintResource($complaint), 'تم الرد على الشكوى');
    }

    /**
     * GET /api/v1/admin/complaints/stats
     */
    public function stats(): JsonResponse
    {
        return $this->success($this->complaintService->getStats());
    }
}
