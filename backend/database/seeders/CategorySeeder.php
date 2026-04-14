<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'إلكترونيات', 'slug' => 'electronics', 'icon' => 'smartphone', 'sort_order' => 1],
            ['name' => 'سيارات ومركبات', 'slug' => 'vehicles', 'icon' => 'car', 'sort_order' => 2],
            ['name' => 'عقارات', 'slug' => 'real-estate', 'icon' => 'home', 'sort_order' => 3],
            ['name' => 'ملابس وأزياء', 'slug' => 'fashion', 'icon' => 'shirt', 'sort_order' => 4],
            ['name' => 'أثاث ومنزل', 'slug' => 'furniture', 'icon' => 'sofa', 'sort_order' => 5],
            ['name' => 'أجهزة منزلية', 'slug' => 'appliances', 'icon' => 'refrigerator', 'sort_order' => 6],
            ['name' => 'خدمات', 'slug' => 'services', 'icon' => 'wrench', 'sort_order' => 7],
            ['name' => 'وظائف', 'slug' => 'jobs', 'icon' => 'briefcase', 'sort_order' => 8],
            ['name' => 'رياضة وترفيه', 'slug' => 'sports', 'icon' => 'dumbbell', 'sort_order' => 9],
            ['name' => 'كتب وتعليم', 'slug' => 'books', 'icon' => 'book-open', 'sort_order' => 10],
            ['name' => 'حيوانات', 'slug' => 'animals', 'icon' => 'cat', 'sort_order' => 11],
            ['name' => 'أخرى', 'slug' => 'other', 'icon' => 'package', 'sort_order' => 12],
        ];

        foreach ($categories as $category) {
            Category::updateOrCreate(['slug' => $category['slug']], $category);
        }
    }
}
