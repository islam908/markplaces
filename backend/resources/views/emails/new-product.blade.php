<x-mail::message>
<div dir="rtl" style="text-align: right;">

# إعلان جديد على Marktplace! 🆕

مرحباً **{{ $subscriber->name }}**،

تم نشر إعلان جديد قد يهمك:

<x-mail::panel>
📦 **{{ $product->title }}**

💰 السعر: **{{ number_format($product->price, 2) }} د.ج**

@if($product->description)
📝 {{ Str::limit($product->description, 150) }}
@endif

📍 {{ $product->city ?? '' }} {{ $product->neighborhood ? '- ' . $product->neighborhood : '' }}
</x-mail::panel>

<x-mail::button :url="config('app.frontend_url', 'http://localhost:8080') . '/products/' . $product->id" color="primary">
عرض الإعلان
</x-mail::button>

</div>

مع أطيب التحيات،<br>
فريق **{{ config('app.name') }}**
</x-mail::message>
