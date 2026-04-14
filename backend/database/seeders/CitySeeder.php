<?php

namespace Database\Seeders;

use App\Models\City;
use Illuminate\Database\Seeder;

class CitySeeder extends Seeder
{
    public function run(): void
    {
        // جميع الولايات الجزائرية الـ 58 (مرتبة حسب الرقم الرسمي)
        $wilayas = [
            ['name' => 'أدرار', 'slug' => 'adrar'],
            ['name' => 'الشلف', 'slug' => 'chlef'],
            ['name' => 'الأغواط', 'slug' => 'laghouat'],
            ['name' => 'أم البواقي', 'slug' => 'oum-el-bouaghi'],
            ['name' => 'باتنة', 'slug' => 'batna'],
            ['name' => 'بجاية', 'slug' => 'bejaia'],
            ['name' => 'بسكرة', 'slug' => 'biskra'],
            ['name' => 'بشار', 'slug' => 'bechar'],
            ['name' => 'البليدة', 'slug' => 'blida'],
            ['name' => 'البويرة', 'slug' => 'bouira'],
            ['name' => 'تمنراست', 'slug' => 'tamanrasset'],
            ['name' => 'تبسة', 'slug' => 'tebessa'],
            ['name' => 'تلمسان', 'slug' => 'tlemcen'],
            ['name' => 'تيارت', 'slug' => 'tiaret'],
            ['name' => 'تيزي وزو', 'slug' => 'tizi-ouzou'],
            ['name' => 'الجزائر', 'slug' => 'alger'],
            ['name' => 'الجلفة', 'slug' => 'djelfa'],
            ['name' => 'جيجل', 'slug' => 'jijel'],
            ['name' => 'سطيف', 'slug' => 'setif'],
            ['name' => 'سعيدة', 'slug' => 'saida'],
            ['name' => 'سكيكدة', 'slug' => 'skikda'],
            ['name' => 'سيدي بلعباس', 'slug' => 'sidi-bel-abbes'],
            ['name' => 'عنابة', 'slug' => 'annaba'],
            ['name' => 'قالمة', 'slug' => 'guelma'],
            ['name' => 'قسنطينة', 'slug' => 'constantine'],
            ['name' => 'المدية', 'slug' => 'medea'],
            ['name' => 'مستغانم', 'slug' => 'mostaganem'],
            ['name' => 'المسيلة', 'slug' => 'msila'],
            ['name' => 'معسكر', 'slug' => 'mascara'],
            ['name' => 'ورقلة', 'slug' => 'ouargla'],
            ['name' => 'وهران', 'slug' => 'oran'],
            ['name' => 'البيض', 'slug' => 'el-bayadh'],
            ['name' => 'إليزي', 'slug' => 'illizi'],
            ['name' => 'برج بوعريريج', 'slug' => 'bordj-bou-arreridj'],
            ['name' => 'بومرداس', 'slug' => 'boumerdes'],
            ['name' => 'الطارف', 'slug' => 'el-tarf'],
            ['name' => 'تندوف', 'slug' => 'tindouf'],
            ['name' => 'تيسمسيلت', 'slug' => 'tissemsilt'],
            ['name' => 'الوادي', 'slug' => 'el-oued'],
            ['name' => 'خنشلة', 'slug' => 'khenchela'],
            ['name' => 'سوق أهراس', 'slug' => 'souk-ahras'],
            ['name' => 'تيبازة', 'slug' => 'tipaza'],
            ['name' => 'ميلة', 'slug' => 'mila'],
            ['name' => 'عين الدفلى', 'slug' => 'ain-defla'],
            ['name' => 'النعامة', 'slug' => 'naama'],
            ['name' => 'عين تموشنت', 'slug' => 'ain-temouchent'],
            ['name' => 'غرداية', 'slug' => 'ghardaia'],
            ['name' => 'غليزان', 'slug' => 'relizane'],
            ['name' => 'المغير', 'slug' => 'el-mghair'],
            ['name' => 'المنيعة', 'slug' => 'el-menia'],
            ['name' => 'أولاد جلال', 'slug' => 'ouled-djellal'],
            ['name' => 'برج باجي مختار', 'slug' => 'bordj-baji-mokhtar'],
            ['name' => 'بني عباس', 'slug' => 'beni-abbes'],
            ['name' => 'تيميمون', 'slug' => 'timimoun'],
            ['name' => 'تقرت', 'slug' => 'touggourt'],
            ['name' => 'جانت', 'slug' => 'djanet'],
            ['name' => 'عين صالح', 'slug' => 'in-salah'],
            ['name' => 'عين قزام', 'slug' => 'in-guezzam'],
        ];

        foreach ($wilayas as $wilaya) {
            City::updateOrCreate(['slug' => $wilaya['slug']], $wilaya);
        }
    }
}
