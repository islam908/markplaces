<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Complaint\StoreComplaintRequest;
use App\Http\Resources\ComplaintResource;
use App\Services\ComplaintService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ComplaintController extends Controller
{
    public function __construct(private ComplaintService $complaintService)
    {
    }

    /**
     * GET /api/v1/complaints (user's own complaints)
     */
    public function index(Request $request): JsonResponse
    {
        $complaints = $this->complaintService->list([
            'user_id' => $request->user()->id,
        ]);

        return $this->paginated(
            $complaints->through(fn($c) => new ComplaintResource($c)),
            'تم جلب الشكاوى'
        );
    }

    /**
     * POST /api/v1/complaints
     */
    public function store(StoreComplaintRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['user_id'] = $request->user()->id;

        $complaint = $this->complaintService->create($data);

        return $this->created(new ComplaintResource($complaint->load('user')), 'تم إرسال الشكوى');
    }
}
