<?php

use Illuminate\Support\Facades\Route;


Route::prefix('v1')->group(function () {

    // ─── Public Routes ─────────────────────────────────────────────

    // Auth
    Route::prefix('auth')->group(function () {
        Route::post('register', [\App\Http\Controllers\Api\V1\AuthController::class, 'register']);
        Route::post('login', [\App\Http\Controllers\Api\V1\AuthController::class, 'login']);
        Route::post('send-otp', [\App\Http\Controllers\Api\V1\AuthController::class, 'sendOtp']);
        Route::post('verify-otp', [\App\Http\Controllers\Api\V1\AuthController::class, 'verifyOtp']);
        Route::post('google', [\App\Http\Controllers\Api\V1\GoogleAuthController::class, 'handleGoogleAuth']);
    });

    // Lookups (public)
    Route::get('categories', [\App\Http\Controllers\Api\V1\LookupController::class, 'categories']);
    Route::get('cities', [\App\Http\Controllers\Api\V1\LookupController::class, 'cities']);

    // Products (public read)
    Route::get('products', [\App\Http\Controllers\Api\V1\ProductController::class, 'index']);
    Route::get('products/{id}', [\App\Http\Controllers\Api\V1\ProductController::class, 'show']);
    Route::post('products/{product}/share', [\App\Http\Controllers\Api\V1\ProductController::class, 'share']);

    // Sellers (public profiles)
    Route::get('sellers/{id}', [\App\Http\Controllers\Api\V1\SellerController::class, 'show']);
    Route::get('sellers/{id}/products', [\App\Http\Controllers\Api\V1\SellerController::class, 'products']);

    // Platform settings (public - pledge text)
    Route::get('settings', [\App\Http\Controllers\Api\V1\Admin\SettingsController::class, 'index']);

    // Upload limits (public - for frontend validation display)
    Route::get('upload-limits', function () {
        return response()->json([
            'success' => true,
            'data' => \App\Services\FileUploadService::limits(),
        ]);
    });

    // ─── Authenticated Routes ──────────────────────────────────────

    Route::middleware(['auth:sanctum', 'check.banned'])->group(function () {

        // Auth (authenticated)
        Route::prefix('auth')->group(function () {
            Route::post('logout', [\App\Http\Controllers\Api\V1\AuthController::class, 'logout']);
            Route::get('me', [\App\Http\Controllers\Api\V1\AuthController::class, 'me']);
            Route::match(['put', 'post'], 'profile', [\App\Http\Controllers\Api\V1\AuthController::class, 'updateProfile']);
            Route::put('password', [\App\Http\Controllers\Api\V1\AuthController::class, 'changePassword']);
        });

        // Products (authenticated actions)
        Route::post('products', [\App\Http\Controllers\Api\V1\ProductController::class, 'store']);
        Route::put('products/{product}', [\App\Http\Controllers\Api\V1\ProductController::class, 'update']);
        Route::delete('products/{product}', [\App\Http\Controllers\Api\V1\ProductController::class, 'destroy']);
        Route::post('products/{product}/like', [\App\Http\Controllers\Api\V1\ProductController::class, 'toggleLike']);
        Route::post('products/{product}/mark-sold', [\App\Http\Controllers\Api\V1\ProductController::class, 'markAsSold']);
        Route::post('products/{product}/bump', [\App\Http\Controllers\Api\V1\ProductController::class, 'bump']);
        Route::get('products-liked', [\App\Http\Controllers\Api\V1\ProductController::class, 'liked']);

        // Chats
        Route::prefix('chats')->group(function () {
            Route::get('/', [\App\Http\Controllers\Api\V1\ChatController::class, 'index']);
            Route::post('/', [\App\Http\Controllers\Api\V1\ChatController::class, 'store']);
            Route::get('unread-count', [\App\Http\Controllers\Api\V1\ChatController::class, 'unreadCount']);
            Route::get('total-count', [\App\Http\Controllers\Api\V1\ChatController::class, 'totalCount']);
            Route::get('{chat}/messages', [\App\Http\Controllers\Api\V1\ChatController::class, 'messages']);
            Route::post('{chat}/messages', [\App\Http\Controllers\Api\V1\ChatController::class, 'sendMessage']);
            Route::delete('{chat}', [\App\Http\Controllers\Api\V1\ChatController::class, 'destroy']);
        });

        // Complaints
        Route::prefix('complaints')->group(function () {
            Route::get('/', [\App\Http\Controllers\Api\V1\ComplaintController::class, 'index']);
            Route::post('/', [\App\Http\Controllers\Api\V1\ComplaintController::class, 'store']);
        });

        // Notifications
        Route::prefix('notifications')->group(function () {
            Route::get('/', [\App\Http\Controllers\Api\V1\NotificationController::class, 'index']);
            Route::get('unread-count', [\App\Http\Controllers\Api\V1\NotificationController::class, 'unreadCount']);
            Route::put('{notification}/read', [\App\Http\Controllers\Api\V1\NotificationController::class, 'markAsRead']);
            Route::put('read-all', [\App\Http\Controllers\Api\V1\NotificationController::class, 'markAllAsRead']);
            Route::delete('{notification}', [\App\Http\Controllers\Api\V1\NotificationController::class, 'destroy']);
            Route::delete('/', [\App\Http\Controllers\Api\V1\NotificationController::class, 'destroyAll']);
            Route::delete('read', [\App\Http\Controllers\Api\V1\NotificationController::class, 'destroyRead']);
        });

        // ─── Admin Routes ──────────────────────────────────────────

        Route::prefix('admin')->middleware('role:admin')->group(function () {

            // Dashboard
            Route::get('dashboard', [\App\Http\Controllers\Api\V1\Admin\DashboardController::class, 'index']);

            // Users Management
            Route::prefix('users')->group(function () {
                Route::get('/', [\App\Http\Controllers\Api\V1\Admin\UserController::class, 'index']);
                Route::get('stats', [\App\Http\Controllers\Api\V1\Admin\UserController::class, 'stats']);
                Route::get('{user}', [\App\Http\Controllers\Api\V1\Admin\UserController::class, 'show']);
                Route::put('{user}/ban', [\App\Http\Controllers\Api\V1\Admin\UserController::class, 'ban']);
                Route::put('{user}/unban', [\App\Http\Controllers\Api\V1\Admin\UserController::class, 'unban']);
                Route::put('{user}/role', [\App\Http\Controllers\Api\V1\Admin\UserController::class, 'updateRole']);
            });

            // Products Management
            Route::prefix('products')->group(function () {
                Route::get('/', [\App\Http\Controllers\Api\V1\Admin\ProductController::class, 'index']);
                Route::put('{product}/feature', [\App\Http\Controllers\Api\V1\Admin\ProductController::class, 'toggleFeature']);
                Route::delete('{product}', [\App\Http\Controllers\Api\V1\Admin\ProductController::class, 'destroy']);
            });

            // Complaints Management
            Route::prefix('complaints')->group(function () {
                Route::get('/', [\App\Http\Controllers\Api\V1\Admin\ComplaintController::class, 'index']);
                Route::get('stats', [\App\Http\Controllers\Api\V1\Admin\ComplaintController::class, 'stats']);
                Route::put('{complaint}/reply', [\App\Http\Controllers\Api\V1\Admin\ComplaintController::class, 'reply']);
            });

            // Bank Accounts
            Route::prefix('bank-accounts')->group(function () {
                Route::get('/', [\App\Http\Controllers\Api\V1\Admin\BankAccountController::class, 'index']);
                Route::post('/', [\App\Http\Controllers\Api\V1\Admin\BankAccountController::class, 'store']);
                Route::put('{bankAccount}', [\App\Http\Controllers\Api\V1\Admin\BankAccountController::class, 'update']);
                Route::delete('{bankAccount}', [\App\Http\Controllers\Api\V1\Admin\BankAccountController::class, 'destroy']);
                Route::put('{bankAccount}/toggle', [\App\Http\Controllers\Api\V1\Admin\BankAccountController::class, 'toggle']);
            });

            // Deletion Logs
            Route::prefix('deletion-logs')->group(function () {
                Route::get('/', [\App\Http\Controllers\Api\V1\Admin\DeletionLogController::class, 'index']);
                Route::get('stats', [\App\Http\Controllers\Api\V1\Admin\DeletionLogController::class, 'stats']);
            });

            // Notifications (Admin Send)
            Route::post('notifications', [\App\Http\Controllers\Api\V1\Admin\NotificationController::class, 'send']);

            // Admin Direct Message (creates chat + notification)
            Route::post('send-message', [\App\Http\Controllers\Api\V1\Admin\NotificationController::class, 'sendMessage']);

            // Platform Settings
            Route::put('settings', [\App\Http\Controllers\Api\V1\Admin\SettingsController::class, 'update']);

            // Admin Chat Viewer
            Route::prefix('chats')->group(function () {
                Route::get('/', [\App\Http\Controllers\Api\V1\ChatController::class, 'adminIndex']);
                Route::get('{chat}/messages', [\App\Http\Controllers\Api\V1\ChatController::class, 'messages']);
                Route::delete('messages/{message}', [\App\Http\Controllers\Api\V1\ChatController::class, 'adminDeleteMessage']);
            });

            // Security Warnings
            Route::post('security-warning', [\App\Http\Controllers\Api\V1\Admin\NotificationController::class, 'sendSecurityWarning']);

            // Visitor Statistics
            Route::get('visitor-stats', [\App\Http\Controllers\Api\V1\Admin\VisitorStatsController::class, 'index']);
        });
    });
});
