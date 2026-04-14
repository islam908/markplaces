<x-mail::message>
<div dir="rtl" style="text-align: right;">

# مرحباً بك في Marktplace! 🎉

أهلاً **{{ $user->name }}**،

يسعدنا انضمامك إلى **Marktplace** — سوقك الموثوق للبيع والشراء في الجزائر.

🛍 **ماذا يمكنك فعله الآن؟**

- تصفح المنتجات المتاحة من بائعين موثوقين
- أضف منتجاتك الخاصة للبيع
- تواصل مع البائعين مباشرة
- استمتع بتجربة تسوق آمنة وسهلة

<x-mail::button :url="config('app.frontend_url', 'http://localhost:8080')" color="primary">
ابدأ التصفح الآن
</x-mail::button>

إذا كان لديك أي استفسار، لا تتردد في التواصل معنا.

</div>

مع أطيب التحيات،<br>
فريق **{{ config('app.name') }}**
</x-mail::message>
