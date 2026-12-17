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

يتكامل تطبيق المصحف المفتوح مع الشاشة الرئيسية في أندرويد وiOS ليعرض موضع القراءة والورد اليومي دون فتح التطبيق، ويستخدم مكتبة `expo-widgets` الرسمية في Expo SDK 58.

## الويدجت المتاحة

### متابعة القراءة (2×2)

يعرض آخر صفحة محفوظة مع اسم السورة وزخرفة اسمها بخط المصحف ورقم الصفحة الكبير، وأسفله زر «متابعة القراءة». الضغط على الويدجت يفتح التطبيق على موضع القراءة.

![ويدجت متابعة القراءة](https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/widget-continue-reading.png)

### موضع القراءة (4×2)

يعرض السورة وزخرفتها ورقم الصفحة الكبير مع الحزب والجزء، وهو مناسب لمن يريد نظرة سريعة على موضعه الحالي دون تفاصيل الورد.

![ويدجت موضع القراءة](https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/widget-reading-position.png)

### الورد اليومي (4×2)

صُمّم الويدجت على نمط «الزمرد الهادئ»: حلقة زمردية واحدة كبيرة لورد اليوم تتوسّطها النسبة المئوية، وتحتها عدد الأحزاب المكتملة من الهدف اليومي. وعلى يسارها صفّان هادئان للشهر وآخر 90 يوماً، لكل منهما قيمة ملوّنة وشريط تقدّم رفيع:

- **ورد اليوم (زمردي):** نسبة `dailyTrackerCompleted / dailyTrackerGoal`، وتظهر داخل الحلقة.
- **الشهر (ذهبي):** مجموع الأحزاب في آخر 30 يوماً مقسوماً على هدف 30 يوماً.
- **90 يوماً (أخضر مزرق):** مجموع الأحزاب في آخر 90 يوماً مقسوماً على هدف 90 يوماً.

تُحسب النسبتان الشهرية و90 يوماً من سجل القراءة المحلي (`readingHistory`) مع دمج ورد اليوم الحالي، وتُقصّ كلتاهما عند 100٪.

![ويدجت الورد اليومي](https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/widget-daily-wird.png)

## شاشة القفل

- **iOS:** يعرض Live Activity ملخص القراءة والورد على شاشة القفل وDynamic Island.
- **أندرويد:** يستخدم إشعاراً مستمراً صامتاً على قناة «تقدّم القراءة»، بأهمية افتراضية دون صوت أو اهتزاز، مع ظهور عام على شاشة القفل. يعرض الإشعار المطويّ اسم السورة والنسبة المئوية في السطر الأول، ورقم الصفحة والحزب والورد في السطر الثاني؛ وعند توسيعه يضيف الجزء وشريط تقدّم وتلميحاً للعودة إلى المصحف.

تُفعَّل الميزة من الإعدادات عبر خيار **إشعار تقدّم القراءة**، والبيانات تُحفظ محلياً على الجهاز فقط.

![إشعار تقدّم القراءة في شريط الإشعارات](https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/live-notification-shade.png)

![إشعار تقدّم القراءة على شاشة القفل](https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/live-notification-lock.png)

## لقطات من الشاشة الرئيسية

<div align="center">
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/home-page1-continue-wird.png" alt="ويدجت الورد اليومي ومتابعة القراءة" width="300" />
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/home-page2-reading-position.png" alt="ويدجت الورد اليومي وموضع القراءة" width="300" />
</div>

## ملاحظات

- الويدجت متاحة على أندرويد وiOS، بأحجام `2×2` و`4×2` على أندرويد، و`systemSmall` و`systemMedium` على iOS.
- تُظهر واجهة اختيار الويدجت في أندرويد صورة معاينة حقيقية لكل ويدجت بدلاً من شبكة أيقونة التطبيق الافتراضية.
- يدعم الويدجت الوضعين الفاتح والداكن، وتُحدَّث بياناته تلقائياً عند تغيير الصفحة أو الرواية أو الورد أو السمة.
- إذا لم تكن هناك قراءة سابقة تظهر الحلقة والأشرطة فارغة بنسبة 0٪.

---

- [الورد اليومي](./tracker.md)
- [الإعدادات](./settings.md)
- [العودة إلى الصفحة الرئيسية](../README.md)
