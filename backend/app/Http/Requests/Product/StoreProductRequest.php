<?php

namespace App\Http\Requests\Product;

use App\Services\FileUploadService;
use Illuminate\Foundation\Http\FormRequest;

class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Prepare the data for validation.
     * Ensures numeric fields sent as empty strings are converted to null.
     */
    protected function prepareForValidation(): void
    {
        // Convert empty dimension strings to null so nullable|numeric validation passes
        $dimensionFields = ['dimension_length', 'dimension_width', 'dimension_height'];
        foreach ($dimensionFields as $field) {
            if ($this->has($field) && ($this->input($field) === '' || $this->input($field) === null)) {
                $this->merge([$field => null]);
            }
        }

        // Ensure price is not an empty string
        if ($this->has('price') && $this->input('price') === '') {
            $this->merge(['price' => null]);
        }

        // Ensure location has a value — fallback to city name if empty
        if (!$this->filled('location') && $this->filled('city_id')) {
            $city = \App\Models\City::find($this->input('city_id'));
            if ($city) {
                $this->merge(['location' => $city->name]);
            }
        }
    }

    public function rules(): array
    {
        return [
            'title'            => ['required', 'string', 'min:2', 'max:255'],
            'description'      => ['required', 'string', 'min:5', 'max:5000'],
            'price'            => ['required', 'numeric', 'min:0', 'max:99999999'],
            'category_id'      => ['required', 'integer', 'exists:categories,id'],
            'city_id'          => ['required', 'integer', 'exists:cities,id'],
            'location'         => ['required', 'string', 'max:255'],
            'district'         => ['nullable', 'string', 'max:255'],
            'contact_phone'    => ['nullable', 'string', 'max:20'],
            'dimension_length' => ['nullable', 'numeric', 'min:0', 'max:99999'],
            'dimension_width'  => ['nullable', 'numeric', 'min:0', 'max:99999'],
            'dimension_height' => ['nullable', 'numeric', 'min:0', 'max:99999'],

            // Images
            'images'   => ['required', 'array', 'min:1', 'max:10'],
            'images.*' => ['file', 'mimes:jpeg,png,jpg,webp,gif,heic,heif,avif', 'max:' . FileUploadService::IMAGE_MAX_KB],

            // Video (optional, file upload)
            'video'    => ['nullable', 'file', 'mimetypes:video/mp4,video/quicktime,video/webm,video/x-m4v,video/3gpp,video/mpeg', 'max:' . FileUploadService::VIDEO_MAX_KB],
        ];
    }

    public function messages(): array
    {
        $imgMax  = FileUploadService::humanSize(FileUploadService::IMAGE_MAX_KB * 1024);
        $vidMax  = FileUploadService::humanSize(FileUploadService::VIDEO_MAX_KB * 1024);
        $vidSec  = FileUploadService::VIDEO_MAX_SECONDS;

        return [
            'title.required'      => 'عنوان المنتج مطلوب',
            'title.min'           => 'عنوان المنتج يجب أن يكون حرفين على الأقل',
            'title.max'           => 'عنوان المنتج يجب ألا يتجاوز 255 حرف',
            'description.required'=> 'وصف المنتج مطلوب',
            'description.min'     => 'وصف المنتج يجب أن يكون 5 أحرف على الأقل',
            'description.max'     => 'وصف المنتج يجب ألا يتجاوز 5000 حرف',
            'price.required'      => 'السعر مطلوب',
            'price.numeric'       => 'السعر يجب أن يكون رقمًا',
            'price.min'           => 'السعر يجب أن يكون صفر أو أكبر',
            'price.max'           => 'السعر يتجاوز الحد الأقصى المسموح',
            'category_id.required'=> 'التصنيف مطلوب',
            'category_id.integer' => 'التصنيف غير صالح',
            'category_id.exists'  => 'التصنيف المحدد غير موجود',
            'city_id.required'    => 'الولاية مطلوبة',
            'city_id.integer'     => 'الولاية غير صالحة',
            'city_id.exists'      => 'الولاية المحددة غير موجودة',
            'location.required'   => 'الموقع مطلوب',
            'images.required'     => 'يرجى إضافة صورة واحدة على الأقل',
            'images.min'          => 'يرجى إضافة صورة واحدة على الأقل',
            'images.max'          => 'الحد الأقصى 10 صور',
            'images.array'        => 'صيغة الصور غير صحيحة',
            'images.*.image'      => 'الملف يجب أن يكون صورة',
            'images.*.mimes'      => 'صيغة الصورة يجب أن تكون JPEG أو PNG أو WebP أو GIF',
            'images.*.max'        => "حجم الصورة يجب ألا يتجاوز {$imgMax}",
            'video.mimetypes'     => 'صيغة الفيديو يجب أن تكون MP4 أو MOV أو WebM',
            'video.max'           => "حجم الفيديو يجب ألا يتجاوز {$vidMax}",
            'dimension_length.numeric' => 'الطول يجب أن يكون رقمًا',
            'dimension_width.numeric'  => 'العرض يجب أن يكون رقمًا',
            'dimension_height.numeric' => 'الارتفاع يجب أن يكون رقمًا',
        ];
    }
}
