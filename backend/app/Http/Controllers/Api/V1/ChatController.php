<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Chat\SendMessageRequest;
use App\Http\Requests\Chat\StartChatRequest;
use App\Http\Resources\ChatResource;
use App\Http\Resources\MessageResource;
use App\Models\Chat;
use App\Services\ChatService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ChatController extends Controller
{
    public function __construct(private ChatService $chatService)
    {
    }

    /**
     * GET /api/v1/chats
     */
    public function index(Request $request): JsonResponse
    {
        $chats = $this->chatService->getChatsForUser($request->user()->id);

        return $this->paginated(
            $chats->through(fn($c) => new ChatResource($c)),
            'تم جلب المحادثات'
        );
    }

    /**
     * GET /api/v1/admin/chats — admin views all chats (with optional search)
     */
    public function adminIndex(Request $request): JsonResponse
    {
        $chats = $this->chatService->getAllChats(
            $request->input('search'),
            (int) $request->input('per_page', 30)
        );

        return $this->paginated(
            $chats->through(fn($c) => new ChatResource($c)),
            'تم جلب المحادثات'
        );
    }

    /**
     * POST /api/v1/chats
     */
    public function store(StartChatRequest $request): JsonResponse
    {
        $userId = $request->user()->id;
        $sellerId = $request->input('seller_id');

        if ($userId == $sellerId) {
            return $this->error('لا يمكنك مراسلة نفسك', 422);
        }

        $chat = $this->chatService->getOrCreate(
            $request->input('product_id'),
            $userId,
            $sellerId
        );

        // Send the initial message
        $this->chatService->sendMessage($chat, $userId, $request->input('message'));

        $chat->load(['buyer', 'seller', 'product.images']);

        return $this->created(new ChatResource($chat), 'تم بدء المحادثة');
    }

    /**
     * GET /api/v1/chats/{chat}/messages
     */
    public function messages(Request $request, Chat $chat): JsonResponse
    {
        $userId = $request->user()->id;
        $isAdmin = $request->user()->hasRole('admin');

        if (!$isAdmin && $chat->buyer_id !== $userId && $chat->seller_id !== $userId) {
            return $this->forbidden();
        }

        // Mark as read (only for actual participants, not admin spying)
        if ($chat->buyer_id === $userId || $chat->seller_id === $userId) {
            $this->chatService->markAsRead($chat, $userId);
        }

        $messages = $this->chatService->getMessages($chat);

        return $this->paginated(
            $messages->through(fn($m) => new MessageResource($m)),
            'تم جلب الرسائل'
        );
    }

    /**
     * POST /api/v1/chats/{chat}/messages
     */
    public function sendMessage(SendMessageRequest $request, Chat $chat): JsonResponse
    {
        $userId = $request->user()->id;

        if ($chat->buyer_id !== $userId && $chat->seller_id !== $userId) {
            return $this->forbidden();
        }

        if ($chat->is_closed) {
            return $this->error('المحادثة مغلقة', 422);
        }

        $message = $this->chatService->sendMessage($chat, $userId, $request->input('text'));

        return $this->created(new MessageResource($message), 'تم إرسال الرسالة');
    }

    /**
     * DELETE /api/v1/chats/{chat}
     */
    public function destroy(Request $request, Chat $chat): JsonResponse
    {
        $userId = $request->user()->id;

        if ($chat->buyer_id !== $userId && $chat->seller_id !== $userId && !$request->user()->isAdmin()) {
            return $this->forbidden();
        }

        $this->chatService->deleteChat($chat);

        return $this->success(null, 'تم حذف المحادثة');
    }

    /**
     * DELETE /api/v1/admin/chats/messages/{message} — admin deletes a single message
     */
    public function adminDeleteMessage(Request $request, \App\Models\Message $message): JsonResponse
    {
        $this->chatService->deleteMessage($message);

        return $this->success(null, 'تم حذف الرسالة بنجاح');
    }

    /**
     * GET /api/v1/chats/unread-count
     */
    public function unreadCount(Request $request): JsonResponse
    {
        $count = $this->chatService->getUnreadCount($request->user()->id);

        return $this->success(['unreadCount' => $count]);
    }

    /**
     * GET /api/v1/chats/total-count
     */
    public function totalCount(Request $request): JsonResponse
    {
        $count = $this->chatService->getTotalChatCount($request->user()->id);

        return $this->success(['count' => $count]);
    }
}
