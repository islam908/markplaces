<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\NotificationResource;
use App\Models\Notification;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function __construct(private NotificationService $notificationService)
    {
    }

    /**
     * GET /api/v1/notifications
     */
    public function index(Request $request): JsonResponse
    {
        $notifications = $this->notificationService->getForUser($request->user()->id);

        return $this->paginated(
            $notifications->through(fn($n) => new NotificationResource($n)),
            'تم جلب الإشعارات'
        );
    }

    /**
     * PUT /api/v1/notifications/{notification}/read
     */
    public function markAsRead(Request $request, Notification $notification): JsonResponse
    {
        $this->notificationService->markAsRead($notification);

        return $this->success(null, 'تم القراءة');
    }

    /**
     * PUT /api/v1/notifications/read-all
     */
    public function markAllAsRead(Request $request): JsonResponse
    {
        $this->notificationService->markAllAsRead($request->user()->id);

        return $this->success(null, 'تم قراءة جميع الإشعارات');
    }

    /**
     * GET /api/v1/notifications/unread-count
     */
    public function unreadCount(Request $request): JsonResponse
    {
        $count = $this->notificationService->getUnreadCount($request->user()->id);

        return $this->success(['unreadCount' => $count]);
    }

    /**
     * DELETE /api/v1/notifications/{notification}
     */
    public function destroy(Request $request, Notification $notification): JsonResponse
    {
        $deleted = $this->notificationService->delete($notification, $request->user()->id);

        if (!$deleted) {
            return $this->forbidden('لا يمكنك حذف هذا الإشعار');
        }

        return $this->success(null, 'تم حذف الإشعار');
    }

    /**
     * DELETE /api/v1/notifications
     */
    public function destroyAll(Request $request): JsonResponse
    {
        $count = $this->notificationService->deleteAll($request->user()->id);

        return $this->success(['deletedCount' => $count], 'تم حذف جميع الإشعارات');
    }

    /**
     * DELETE /api/v1/notifications/read
     */
    public function destroyRead(Request $request): JsonResponse
    {
        $count = $this->notificationService->deleteRead($request->user()->id);

        return $this->success(['deletedCount' => $count], 'تم حذف الإشعارات المقروءة');
    }
}
