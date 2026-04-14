<?php

namespace App\Traits;

use Illuminate\Http\JsonResponse;

trait ApiResponse
{
    /**
     * Success response.
     */
    protected function success($data = null, string $message = 'تمت العملية بنجاح', int $code = 200): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => $data,
        ], $code);
    }

    /**
     * Created response.
     */
    protected function created($data = null, string $message = 'تم الإنشاء بنجاح'): JsonResponse
    {
        return $this->success($data, $message, 201);
    }

    /**
     * No content response.
     */
    protected function noContent(): JsonResponse
    {
        return response()->json(null, 204);
    }

    /**
     * Error response.
     */
    protected function error(string $message = 'حدث خطأ', int $code = 400, $errors = null): JsonResponse
    {
        $response = [
            'success' => false,
            'message' => $message,
        ];

        if ($errors) {
            $response['errors'] = $errors;
        }

        return response()->json($response, $code);
    }

    /**
     * Unauthorized response.
     */
    protected function unauthorized(string $message = 'غير مصرح'): JsonResponse
    {
        return $this->error($message, 401);
    }

    /**
     * Forbidden response.
     */
    protected function forbidden(string $message = 'ليس لديك صلاحية'): JsonResponse
    {
        return $this->error($message, 403);
    }

    /**
     * Not found response.
     */
    protected function notFound(string $message = 'غير موجود'): JsonResponse
    {
        return $this->error($message, 404);
    }

    /**
     * Paginated response.
     */
    protected function paginated($paginator, string $message = 'تمت العملية بنجاح'): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => $paginator->items(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }
}
