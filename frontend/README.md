# لوماج - LWMAJ

أكبر سوق إلكتروني للأثاث المستعمل في المملكة العربية السعودية.

**الموقع**: [https://lwmaj.com](https://lwmaj.com)

## حول المشروع

**لوماج** هو منصة إلكترونية لبيع وشراء الأثاث المستعمل بسهولة وأمان. يتيح للمستخدمين عرض منتجاتهم، التواصل مع المشترين، وإتمام عمليات البيع والشراء بشكل آمن.

## التقنيات المستخدمة

### الواجهة الأمامية (Frontend)
- **React** + **TypeScript**
- **Vite** (أداة البناء)
- **Tailwind CSS** (التنسيقات)
- **shadcn/ui** (مكونات الواجهة)
- **TanStack React Query** (إدارة البيانات)
- **React Router** (التنقل بين الصفحات)

### الواجهة الخلفية (Backend)
- **Laravel** (PHP Framework)
- **MySQL** (قاعدة البيانات)
- **Laravel Sanctum** (المصادقة)
- **Pusher** (الإشعارات الفورية)

## التشغيل المحلي

### المتطلبات
- Node.js >= 18
- PHP >= 8.1
- Composer
- MySQL

### الواجهة الأمامية

```bash
cd frontend
npm install
npm run dev
```

### الواجهة الخلفية

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

## البناء للإنتاج

```bash
cd frontend
npm run build
```

## النشر

- الدومين: `lwmaj.com`
- يجب تفعيل HTTPS عبر SSL/TLS
- تأكد من ضبط متغيرات البيئة في `.env`
