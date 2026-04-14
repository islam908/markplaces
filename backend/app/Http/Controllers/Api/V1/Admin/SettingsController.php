<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdatePlatformSettingsRequest;
use App\Models\PlatformSetting;
use Illuminate\Http\JsonResponse;

class SettingsController extends Controller
{
    private const DEFAULT_PLEDGE_TEXT = "أتعهد بأن المنتج المعروض مطابق للوصف والصور المرفقة، وأنني المالك الحقيقي له.\nكما أتعهد بالتعامل بأمانة وصدق مع المشترين وعدم التلاعب بالأسعار أو المواصفات.";

    /**
     * GET /api/v1/admin/settings
     */
    public function index(): JsonResponse
    {
        $settings = PlatformSetting::getAllSettings();

        $result = [
            'pledgeText' => !empty($settings['pledge_text']) ? $settings['pledge_text'] : self::DEFAULT_PLEDGE_TEXT,
        ];

        return $this->success($result);
    }

    /**
     * PUT /api/v1/admin/settings
     */
    public function update(UpdatePlatformSettingsRequest $request): JsonResponse
    {
        $data = $request->validated();

        if (isset($data['pledge_text'])) {
            PlatformSetting::setValue('pledge_text', $data['pledge_text']);
        }

        return $this->success(null, 'تم تحديث الإعدادات');
    }
}
