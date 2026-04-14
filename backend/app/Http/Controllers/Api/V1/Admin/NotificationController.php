<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SendNotificationRequest;
use App\Http\Resources\ChatResource;
use App\Http\Resources\NotificationResource;
use App\Services\ChatService;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function __construct(
        private NotificationService $notificationService,
        private ChatService $chatService,
    ) {
    }

    /**
     * POST /api/v1/admin/notifications
     * Send a notification (used for broadcasts only now).
     */
    public function send(SendNotificationRequest $request): JsonResponse
    {
        $data = $request->validated();

        if (!empty($data['is_broadcast']) || empty($data['user_id'])) {
            $notification = $this->notificationService->broadcast(
                $data['title'],
                $data['message'],
                $request->user()->id,
                'admin_message'
            );
        } else {
            $notification = $this->notificationService->sendToUser(
                $data['user_id'],
                $data['title'],
                $data['message'],
                $request->user()->id,
                'admin_message'
            );
        }

        return $this->created(new NotificationResource($notification), 'تم إرسال الإشعار');
    }

    /**
     * POST /api/v1/admin/send-message
     * Send a direct message to a specific user via chat + brief notification.
     */
    public function sendMessage(Request $request): JsonResponse
    {
        $data = $request->validate([
            'user_id' => ['required', 'exists:users,id'],
            'title' => ['required', 'string', 'max:255'],
            'message' => ['required', 'string', 'max:2000'],
        ]);

        $adminId = $request->user()->id;
        $userId = $data['user_id'];

        // 1. Create or get admin chat with this user
        $chat = $this->chatService->getOrCreateAdminChat($adminId, $userId);

        // 2. Send the actual message content in the chat
        $messageText = !empty($data['title'])
            ? "📌 {$data['title']}\n\n{$data['message']}"
            : $data['message'];

        $this->chatService->sendMessage($chat, $adminId, $messageText);

        // 3. Send a brief notification (no message content, just alert)
        $this->notificationService->sendToUser(
            $userId,
            'رسالة جديدة من إدارة المنصة 📩',
            'لديك رسالة جديدة من إدارة المنصة. اذهب إلى صندوق الرسائل لقراءتها.',
            $adminId,
            'admin_message'
        );

        $chat->load(['buyer', 'seller', 'product.images']);

        return $this->created(new ChatResource($chat), 'تم إرسال الرسالة بنجاح');
    }

    /**
     * POST /api/v1/admin/security-warning
     * Send a security warning notification to a specific user.
     */
    public function sendSecurityWarning(Request $request): JsonResponse
    {
        $data = $request->validate([
            'user_id' => ['required', 'exists:users,id'],
            'reason' => ['required', 'string', 'max:50'],
            'message' => ['nullable', 'string', 'max:2000'],
        ]);

        $reasons = [
            'bad_language' => 'استخدام ألفاظ غير لائقة',
            'external_transfer' => 'محاولة تحويل خارجي',
            'spam' => 'إرسال رسائل مزعجة',
            'fraud' => 'محاولة احتيال',
            'harassment' => 'تحرش أو مضايقة',
            'other' => 'مخالفة أخرى',
        ];

        $reasonLabel = $reasons[$data['reason']] ?? $data['reason'];
        $customMessage = !empty($data['message']) ? "\n\n{$data['message']}" : '';

        $title = '⚠️ تنبيه أمان';
        $message = "لقد تم رصد مخالفة: {$reasonLabel}. نرجو الالتزام بسياسات المنصة لتجنب حظر حسابك.{$customMessage}";

        $notification = $this->notificationService->sendToUser(
            $data['user_id'],
            $title,
            $message,
            $request->user()->id,
            'security_warning'
        );

        return $this->created(new NotificationResource($notification), 'تم إرسال تنبيه الأمان بنجاح');
    }
}
