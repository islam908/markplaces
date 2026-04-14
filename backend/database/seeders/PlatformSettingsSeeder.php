<?php

namespace Database\Seeders;

use App\Models\PlatformSetting;
use Illuminate\Database\Seeder;

class PlatformSettingsSeeder extends Seeder
{
    public function run(): void
    {
        PlatformSetting::setValue('pledge_text', 'أتعهد بأن المنتج المعروض مطابق للوصف والصور المرفقة، وأنني المالك الحقيقي له.\nكما أتعهد بالتعامل بأمانة وصدق مع المشترين وعدم التلاعب بالأسعار أو المواصفات.');
    }
}
