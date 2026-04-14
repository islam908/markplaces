<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\UserService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function __construct(private UserService $userService)
    {
    }

    /**
     * GET /api/v1/admin/users
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['search', 'is_banned', 'role']);
        $users = $this->userService->list($filters, $request->input('per_page', 15));

        return $this->paginated(
            $users->through(fn($u) => new UserResource($u)),
            'تم جلب المستخدمين'
        );
    }

    /**
     * GET /api/v1/admin/users/{user}
     */
    public function show(User $user): JsonResponse
    {
        $user = $this->userService->find($user->id);

        return $this->success(new UserResource($user));
    }

    /**
     * PUT /api/v1/admin/users/{user}/ban
     */
    public function ban(User $user): JsonResponse
    {
        if ($user->isAdmin()) {
            return $this->error('لا يمكن حظر مدير النظام', 422);
        }

        $this->userService->ban($user);

        return $this->success(null, 'تم حظر المستخدم');
    }

    /**
     * PUT /api/v1/admin/users/{user}/unban
     */
    public function unban(User $user): JsonResponse
    {
        $this->userService->unban($user);

        return $this->success(null, 'تم رفع الحظر');
    }

    /**
     * PUT /api/v1/admin/users/{user}/role
     */
    public function updateRole(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'role' => ['required', 'string', 'in:admin,vendor,customer'],
        ]);

        $user = $this->userService->updateRole($user, $validated['role']);

        return $this->success(new UserResource($user), 'تم تحديث الدور');
    }

    /**
     * GET /api/v1/admin/users/stats
     */
    public function stats(): JsonResponse
    {
        return $this->success($this->userService->getStats());
    }
}
