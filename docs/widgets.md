<style>
  body { direction: rtl; text-align: right; }
  img {
    display: block;
    margin: 0 auto;
    max-width: 100%;
    height: auto;
  }
</style>

# الويدجت وشاشة القفل

يتكامل تطبيق المصحف المفتوح مع الشاشة الرئيسية لأندرويد وiOS لتقديم موضع القراءة والورد اليومي دون فتح التطبيق. تستخدم الميزة مكتبة `expo-widgets` الرسمية لـ Expo SDK 58.

## الويدجت المتاحة

### متابعة القراءة (2×2)

يعرض آخر صفحة محفوظة، اسم السورة، وزخرفة اسم السورة بخط المصحف، مع زر واضح للمتابعة. الضغط على الويدجت يفتح التطبيق على موضع القراءة.

![ويدجت متابعة القراءة](https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/widget-continue-reading.png)

### موضع القراءة (4×2)

يعرض السورة والزخرفة ورقم الصفحة والحزب والجزء. مناسب لمن يريد نظرة سريعة على موضعه الحالي دون تفاصيل الورد.

![ويدجت موضع القراءة](https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/widget-reading-position.png)

### الورد اليومي (4×2)

يعرض ثلاث حلقات متحدة المركز:

- **الحلقة الخارجية (زمردي):** نسبة إنجاز ورد اليوم.
- **الحلقة الوسطى (ذهبي):** إجمالي الأحزاب في آخر 30 يوماً مقارنة بهدف 30 يوماً.
- **الحلقة الداخلية (رمادي مزرق):** إجمالي الأحزاب في آخر 90 يوماً مقارنة بهدف 90 يوماً.

بجانب الحلقات تظهر قيم كل فترة ونقاط ملوّنة تطابق ألوان الحلقات، مع شرح حالة اليوم (متبقٍ أو مكتمل).

![ويدجت الورد اليومي](https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/widget-daily-wird.png)

## شاشة القفل

- **iOS:** يمكن تشغيل Live Activity لعرض حالة القراءة والورد في شاشة القفل وDynamic Island.
- **أندرويد:** يستخدم إشعاراً مستمراً (ongoing notification) يعرض ملخص القراءة والورد، ويظهر في شاشة القفل حسب إعدادات الإشعارات.

تُفعَّل الميزة من الإعدادات عبر خيار **شريط القراءة المباشر**. البيانات تُحفظ محلياً على الجهاز فقط.

## لقطات من الشاشة الرئيسية

<div align="center">
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/home-page1-continue-wird.png" alt="ويدجت متابعة القراءة والورد اليومي" width="300" />
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/home-page2-reading-position.png" alt="ويدجت موضع القراءة" width="300" />
</div>

## ملاحظات

- الويدجت متاحة على أندرويد وiOS، مع أحجام مناسبة لكل نظام.
- تعتمد الحلقات على سجل القراءة المحلي (`readingHistory`) والورد الحالي؛ إذا لم تكن هناك قراءة سابقة تظهر الحلقات فارغة.
- يدعم التطبيق الوضعين الفاتح والداكن، ويستخدم الخط العربي للنظام مع زخرفة السورة المحفوظة من خط المصحف الأصلي.

---

- [الورد اليومي](./tracker.md)
- [الإعدادات](./settings.md)
- [العودة إلى الصفحة الرئيسية](./README.md)
