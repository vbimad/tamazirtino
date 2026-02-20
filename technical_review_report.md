# تقرير المراجعة التقنية لمشروع Tamazirtino

التاريخ: 2026-02-06  
نوع المشروع: React + Vite (SPA) + Supabase

## الملخص التنفيذي

المشروع غني بالميزات والبناء (`build`) ينجح، لكن توجد مشكلات حرجة في تفويض الصلاحيات الأمنية ضمن سياسات قاعدة البيانات والتحكم في حجوزات النقل. كذلك توجد فجوات كبيرة في القابلية للصيانة والاعتمادية (455 خطأ TypeScript وعدم وجود خط اختبارات)، بالإضافة إلى فجوات واضحة في الأداء وSEO التقني.

---

## النتائج الحرجة

### 1) أي مستخدم `authenticated` يحصل على صلاحيات Admin كاملة في قاعدة البيانات
- الشدة: حرج
- الأدلة:
  - `supabase/schema.sql:478` حتى `supabase/schema.sql:543` تمنح CRUD واسعًا لدور `authenticated` باستخدام `USING (true)` و`WITH CHECK (true)` على الجداول الأساسية.
  - التسجيل العام متاح من الواجهة:
    - `src/App.tsx:108` (`/auth`)
    - `src/contexts/AuthContext.tsx:175` و`src/contexts/AuthContext.tsx:177` (`supabase.auth.signUp`)
- الأثر:
  - أي مستخدم جديد مسجل يمكنه نظريًا قراءة/تعديل/حذف بيانات حساسة خاصة بالعملاء والعمل بمجرد امتلاكه جلسة مصادق عليها.
- الإصلاح الموصى به:
  - استبدال سياسات `authenticated` العامة بسياسات قائمة على الأدوار (`profiles.role = 'admin'`) أو JWT claims.
  - إنشاء سياسات قراءة/كتابة صريحة لكل جدول حسب الأدوار الفعلية.
  - إبقاء التسجيل العام فقط للجداول الآمنة للمستخدم النهائي.

### 2) سياسات RLS لجدول `transport_bookings` تكشف جميع الحجوزات للعامة
- الشدة: حرج
- الأدلة:
  - `supabase/migrations/20260205_transport_bookings.sql:63` (`FOR SELECT TO public USING (true)`)
  - `supabase/migrations/20260205_transport_bookings.sql:70` (`FOR UPDATE TO public USING (status = 'pending')`)
- الأثر:
  - مستخدمون غير مصادقين يمكنهم قراءة وتعديل سجلات الحجوزات (تعريض PII والتلاعب بالحجوزات).
- الإصلاح الموصى به:
  - قصر القراءة/التعديل العام على تدفق مرجعية الحجز + رمز تحقق للتواصل فقط.
  - إبقاء الإدراج العام بشروط `WITH CHECK` صارمة.
  - نقل عمليات التعديل إلى Edge Functions مؤمنة.

### 3) تسريب إعدادات حساسة عبر `site_settings` المقروءة للعامة
- الشدة: حرج
- الأدلة:
  - سياسة قراءة عامة لإعدادات الموقع:
    - `supabase/schema.sql:424` و`supabase/schema.sql:425`
  - حفظ مفتاح API للشاتبوت داخل الإعدادات:
    - `src/pages/admin/tabs/ChatBotTab.tsx:224`
    - `src/pages/admin/tabs/ChatBotTab.tsx:179`
  - الواجهة الأمامية تقرأ كل إعدادات الموقع:
    - `src/lib/db/settings.ts:12`
- الأثر:
  - أي سر يُحفظ في الإعدادات (مثل مفاتيح AI API) قد يصبح مكشوفًا لجميع الزوار.
- الإصلاح الموصى به:
  - فصل الإعدادات العامة عن إعدادات الإدارة/الخاصة في جداول منفصلة.
  - منع حفظ أسرار المزودين داخل جداول قابلة للقراءة العامة.
  - تمرير طلبات AI عبر Backend/Edge Function مع أسرار على الخادم فقط.

---

## النتائج عالية الخطورة

### 4) حارس الجلسة في الواجهة يثق بحالة `localStorage`
- الشدة: مرتفع
- الأدلة:
  - `src/components/auth/ProtectedRoute.tsx:13`، `src/components/auth/ProtectedRoute.tsx:21`، `src/components/auth/ProtectedRoute.tsx:37`
  - `src/lib/adminAuth.ts:131` ("trust local session")
- الأثر:
  - يمكن تجاوز ضبط الوصول على مستوى الواجهة إذا تم التلاعب بالحالة المحلية.
- الإصلاح الموصى به:
  - اشتراط التحقق الخادمي للجلسة ودور admin قبل عرض مسارات الإدارة.
  - إزالة fallback المتساهل القائم على "الثقة عند الخطأ".

### 5) نموذج "التخزين الآمن" قابل للعكس داخل المتصفح ويمكن أن يعود لنص واضح
- الشدة: مرتفع
- الأدلة:
  - اشتقاق المفتاح من origin + salt ثابت:
    - `src/lib/secureStorage.ts:33`
  - عدد دورات PBKDF2 منخفض جدًا:
    - `src/lib/secureStorage.ts:7`
  - fallback إلى plaintext:
    - `src/lib/secureStorage.ts:121`، `src/lib/secureStorage.ts:129`، `src/lib/secureStorage.ts:141`، `src/lib/secureStorage.ts:149`
- الأثر:
  - القيم الحساسة غير محمية بشكل قوي أمام XSS أو اختراق البيئة المحلية.
- الإصلاح الموصى به:
  - تجنب تخزين عناصر المصادقة الحساسة في `localStorage`.
  - استخدام Cookies من نوع HttpOnly/Secure لإدارة الجلسات قدر الإمكان.
  - إزالة fallback النصي للمفاتيح الحساسة.

### 6) حقن HTML غير مُفلتر داخل نافذة طباعة تأكيد الحجز
- الشدة: مرتفع
- الأدلة:
  - دمج قيم قادمة من المستخدم داخل HTML خام:
    - `src/components/BookingConfirmationPDF.tsx:231`، `src/components/BookingConfirmationPDF.tsx:235`، `src/components/BookingConfirmationPDF.tsx:239`
  - كتابة خام داخل document جديد:
    - `src/components/BookingConfirmationPDF.tsx:297`
- الأثر:
  - يمكن تنفيذ script عبر محتوى مخزن/منعكس داخل نافذة الطباعة/التنزيل.
- الإصلاح الموصى به:
  - عمل escape لكل القيم المدمجة أو بناء عرض الطباعة عبر DOM APIs آمنة.
  - إعادة استخدام دالة escape مركزية.

---

## النتائج متوسطة الخطورة

### 7) دين تقني مرتفع جدًا في Type Safety وقابلية الصيانة
- الشدة: متوسط
- الأدلة:
  - عدد أخطاء TypeScript: 455 (`npx tsc --noEmit`)
  - وجود imports مرتبطة بإصدار داخل الكود:
    - `src/components/ui/*` (مثال: `src/components/ui/badge.tsx:2`)
    - تم العثور على 61 حالة
- الأثر:
  - زيادة احتمال الانحدارات (regressions) وبطء التسليم.
- الإصلاح الموصى به:
  - إزالة suffix الإصدارات من import paths واستخدام package specifiers الطبيعية.
  - إضافة `src/vite-env.d.ts` لدعم `import.meta.env`.
  - معالجة أخطاء TS على دفعات حسب الأولوية (auth ثم booking ثم listing).

### 8) لا توجد بوابات جودة آلية (lint/tests)
- الشدة: متوسط
- الأدلة:
  - `package.json:77` إلى `package.json:79` تحتوي فقط `dev` و`build`
  - لا توجد اختبارات تطبيق داخل `src` (`.test`/`.spec` غير موجودة)
- الأثر:
  - الانحدارات أكثر احتمالًا وأصعب اكتشافًا مبكرًا.
- الإصلاح الموصى به:
  - إضافة scripts: `lint` و`typecheck` و`test`.
  - إضافة smoke tests لمسارات الحجز/المصادقة/الإدارة.

### 9) حمولة الإنتاج ثقيلة، خاصة الصور وJS الأولي
- الشدة: متوسط
- الأدلة (من `npm run build`):
  - `1f7f...png` بحجم ~ 7.13 MB
  - `edbcc...png` بحجم ~ 2.08 MB
  - `index-q5Xu6qTW.js` بحجم ~ 479.6 KB
  - `vendor-CCK9nrwZ.js` بحجم ~ 461.0 KB
  - `charts-P8bau4M4.js` بحجم ~ 384.1 KB
  - `src/App.tsx:16` إلى `src/App.tsx:27` تحتوي imports مباشرة كثيرة لصفحات غير lazy
- الأثر:
  - بطء LCP/TTI على الموبايل وضعف Core Web Vitals.
- الإصلاح الموصى به:
  - تحويل صور hero/logo إلى WebP/AVIF وتوفير أحجام responsive.
  - زيادة lazy loading للصفحات/المكونات الأكبر من 100 KB.
  - عمل preload فقط للأصول الحرجة فعلاً.

### 10) مشكلة UX على الموبايل: لوحة الشاتبوت قد تتجاوز عرض الشاشة
- الشدة: متوسط
- الأدلة:
  - `src/components/ChatBotWidget.tsx:124` عرض ثابت `380`
  - `src/components/ChatBotWidget.tsx:66` و`src/components/ChatBotWidget.tsx:123` تموضع جانبي ثابت
- الأثر:
  - قص أفقي أو overflow على الشاشات الصغيرة.
- الإصلاح الموصى به:
  - استخدام عرض مرن (`min(92vw, 380px)`) مع هامش جانبي آمن.

### 11) خط أساس SEO التقني غير مكتمل
- الشدة: متوسط
- الأدلة:
  - ملفات robots/sitemap غير موجودة:
    - `robots.txt` (False)، `sitemap.xml` (False)، `public/robots.txt` (False)، `public/sitemap.xml` (False)
  - `og:url` فارغ:
    - `index.html:20`
  - canonical يعتمد `window.location.href` الخام:
    - `src/components/SEO.tsx:24`، `src/components/SEO.tsx:48`
  - مسارات مكررة:
    - `src/App.tsx:98`، `src/App.tsx:99`
- الأثر:
  - احتمال فهرسة نسخ URLs مكررة وضعف التحكم في الزحف والفهرسة.
- الإصلاح الموصى به:
  - إضافة robots + توليد sitemap.
  - توحيد canonical URLs وحذف tracking params.
  - فرض نمط route canonical واحد مع redirect rules.

---

## النتائج منخفضة الخطورة

### 12) إعدادات headers قديمة/مضللة في Vite dev server
- الشدة: منخفض
- الأدلة:
  - CSP في التطوير يسمح `unsafe-inline` و`unsafe-eval`:
    - `vite.config.ts:105`
  - تفعيل `X-XSS-Protection` (قديمة/مهجورة):
    - `vite.config.ts:127`
  - HSTS مضبوط ضمن dev server:
    - `vite.config.ts:125`
- الأثر:
  - تشويش في الصورة الأمنية بين بيئة التطوير والإنتاج.
- الإصلاح الموصى به:
  - إبقاء headers التطويرية بالحد الأدنى، وفرض headers صارمة على edge/CDN في الإنتاج.

---

## المراجعة حسب المحاور المطلوبة

### 1) جودة الكود البرمجي
- إيجابي: هيكلية واضحة ومقسمة جيدًا (`src/lib/db`, contexts, components).
- يحتاج تحسين: عدد أخطاء TS مرتفع، imports بإصدارات داخلية، وعدم وجود lint/test scripts.

### 2) الأداء والسرعة
- إيجابي: يوجد lazy loading على مستوى المسارات لعدة صفحات.
- يحتاج تحسين: أحجام صور كبيرة جدًا وchunk أولي ثقيل.

### 3) الأمان
- أخطر نقطة: نموذج تفويض الصلاحيات عبر RLS متساهل بشكل مفرط حاليًا.
- مخاطر إضافية: كشف حجوزات النقل للعامة، تسرب أسرار الإعدادات، والثقة في الجلسة المحلية.

### 4) التوافق والمتصفح
- يعمل على متصفحات حديثة (`ES2020` target)، لكن توجد حالات طرفية responsive (عرض الشاتبوت).
- التحقق العملي عبر Chrome/Firefox/Safari لم يتم أتمتته بالكامل ضمن هذه المراجعة.

### 5) تجربة المستخدم (UX) من الناحية التقنية
- التفاعلات غنية ودعم تعدد اللغات جيد.
- مشاكل تقنية مؤثرة على UX: تحميل أولي ثقيل واحتمال overflow في الشاتبوت على الموبايل.

### 6) الاستقرار والمرونة
- البناء ينجح، لكن الاعتمادية تتأثر بغياب بوابات الاختبار وارتفاع أخطاء TS.
- كثير من استعلامات البيانات تعتمد `select('*')` بشكل واسع ويمكن تضييقها.

### 7) توافق SEO التقني
- الميتاداتا الأساسية موجودة، لكن robots/sitemap/canonical normalization/hreflang strategy غير مكتملة.

---

## أوامر التحقق التي تم تشغيلها
- `npm run build` -> ناجح
- `npx tsc --noEmit` -> فشل مع 455 خطأ
- `npm audit --omit=dev` -> 0 ثغرات معروفة

---

## خطة الأولويات المقترحة
1. إحكام سياسات RLS (نموذج دور admin + إصلاح سياسات حجوزات النقل).
2. إزالة الأسرار من `site_settings` العامة ونقل استدعاءات AI إلى الخادم.
3. إصلاح نظافة البناء وTypeScript (imports ذات الإصدارات، env typings، أعلى تجمعات الأخطاء).
4. تحسين الأداء (ضغط/تحويل الصور + lazy loading إضافي).
5. إكمال خط أساس SEO (ملفات robots/sitemap + سياسة canonical).
6. إضافة بوابات جودة CI (`typecheck`, `lint`, smoke tests).
