<style>
  body { direction: rtl; text-align: right; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; }
  th, td { border: 1px solid #ddd; padding: 8px; text-align: right; }
  code { direction: ltr; unicode-bidi: embed; }
</style>

# المصادر والبيانات والتراخيص

تحتفظ هذه الصفحة بالمرجع التقني الكامل لجميع قواعد البيانات، ملفات التفاسير، الفهارس، التلاوات الصوتية، والمكتبات المستخدمة في تطبيق **المصحف المفتوح**، مع الإشارة إلى الملف المرجعي [`assets/datasets-metadata.json`](../assets/datasets-metadata.json).

> يمكن إعادة توليد ملف البيانات الوصفية والتحقق من بصمات `SHA-256` عبر الأمر:
> `node scripts/generate-datasets-metadata.mjs`

## التفاسير وكتب المعاني

| الاسم                                | الملف                                | المصدر                                                         | الترخيص                             | SHA-256                                                            |
| ------------------------------------ | ------------------------------------ | -------------------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------ |
| كلمات القرآن (مفردات وتفسير الكلمات) | `cdn/tafaseer/quran-words.json.gz`   | [موقع كلمات القرآن (quran-words.com)](https://quran-words.com) | Public Islamic Educational Resource | `ac6f9de303d4db497980c8f1829d56fb0ad3b600824b5d05ba9f9b2a06f449b9` |
| إعراب القرآن                         | `cdn/tafaseer/earab.json.gz`         | [مشروع آيات — جامعة الملك سعود](https://quran.ksu.edu.sa/ayat) | Public Islamic Educational Resource | `735d4bbb901e9a8a321a2fb50cb402f1b108bab153c143f48a68a7c0e6fff394` |
| معاني القرآن                         | `cdn/tafaseer/maany.json.gz`         | [مشروع آيات — جامعة الملك سعود](https://quran.ksu.edu.sa/ayat) | Public Islamic Educational Resource | `265a717679b78b408467bab4ba993ee7b72f4e2deb5909354a8dc7ea053c0f9f` |
| التفسير الميسر                       | `cdn/tafaseer/muyassar.json.gz`      | [مشروع آيات — جامعة الملك سعود](https://quran.ksu.edu.sa/ayat) | Public Islamic Educational Resource | `72cd9fcfd809feae15628a7e9b8e320cfbae6a9b27900576fde4fb3ba384f6c6` |
| تفسير السعدي                         | `cdn/tafaseer/saady.json.gz`         | [مشروع آيات — جامعة الملك سعود](https://quran.ksu.edu.sa/ayat) | Public Islamic Educational Resource | `321c80bc11d3ca7a928db8baaa1bbf24e99719d79712c585614b35c03d8f3a4e` |
| تفسير ابن كثير                       | `cdn/tafaseer/katheer.json.gz`       | [مشروع آيات — جامعة الملك سعود](https://quran.ksu.edu.sa/ayat) | Public Islamic Educational Resource | `f9266f1db8f3aa0a97652085cc5d726a5ed5a3aba23743d2ad5f821217092cc7` |
| تفسير البغوي                         | `cdn/tafaseer/baghawy.json.gz`       | [مشروع آيات — جامعة الملك سعود](https://quran.ksu.edu.sa/ayat) | Public Islamic Educational Resource | `5a6a4f615d002f7dec5feb74706585c7e3f519fb5ef96faa07909c15ee0628fb` |
| تفسير القرطبي                        | `cdn/tafaseer/qortoby.json.gz`       | [مشروع آيات — جامعة الملك سعود](https://quran.ksu.edu.sa/ayat) | Public Islamic Educational Resource | `d00125cf7c057a23ec0d62d26af93c82f753fec073765becc3e6fba814bbd65b` |
| تفسير الطبري                         | `cdn/tafaseer/tabary.json.gz`        | [مشروع آيات — جامعة الملك سعود](https://quran.ksu.edu.sa/ayat) | Public Islamic Educational Resource | `9cd8585adddacaffaaebf1f907522775e1b5fa397aa739f24d5deb21ae2ea652` |
| التحرير والتنوير (ابن عاشور)         | `cdn/tafaseer/tanweer.json.gz`       | [مشروع آيات — جامعة الملك سعود](https://quran.ksu.edu.sa/ayat) | Public Islamic Educational Resource | `2ce18c5c98c70297b6e18a48a2915390b1eb5e0d68e32293f950c207008cc92a` |
| التفسير الوسيط (طنطاوي)              | `cdn/tafaseer/waseet.json.gz`        | [مشروع آيات — جامعة الملك سعود](https://quran.ksu.edu.sa/ayat) | Public Islamic Educational Resource | `264709e7f79488d2a4aa3426c4d5f9c41b039e62ced6479082a4e76a233e97ef` |
| أسباب النزول (الواحدي)               | `cdn/tafaseer/nozool-wahidy.json.gz` | [مشروع آيات — جامعة الملك سعود](https://quran.ksu.edu.sa/ayat) | Public Islamic Educational Resource | `1568eefb5232fed1ef657b069b6de8a094f934cbb67995e28439dc5f0de174d8` |

## بيانات القرآن والفهارس (JSON)

| الاسم                                      | الملف                                                            | المصدر                                                                                                           | الترخيص                             | SHA-256                                                            |
| ------------------------------------------ | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------ |
| نص القرآن الكريم الموحد                    | `assets/quran-metadata/shared/quran.json.gz`                     | [Zizwar/mushaf-mauri & forabi/aQuran](https://github.com/Zizwar/mushaf-mauri)                                    | MIT                                 | `3a18d77208df84d6fc868d6ec373e45d596a40a6e144b7c172c322b6062eb638` |
| التعريف بسور القرآن الكريم (معلومات السور) | `assets/quran-metadata/shared/surah-info-ar.json`                | [QUL (Quran Foundation)](https://qul.tarteel.ai) & [بطاقات القرآن الكريم (albitaqat.com)](https://albitaqat.com) | Public Islamic Educational Resource | `ba6ad5c91944ff9a3d2105bcc21dca83cd426b76768eb2119785db142592ad47` |
| بيانات الآيات — حفص                        | `assets/quran-metadata/mushaf-elmadina-hafs-assim/aya.json`      | [Zizwar/mushaf-mauri & forabi/aQuran](https://github.com/Zizwar/mushaf-mauri)                                    | MIT                                 | `605ffbd1959ce9fea24e0c65b645f6ba0b13dc3f0430deb9f0053f8629c503cd` |
| بيانات الأجزاء — حفص                       | `assets/quran-metadata/mushaf-elmadina-hafs-assim/chapter.json`  | [Zizwar/mushaf-mauri & forabi/aQuran](https://github.com/Zizwar/mushaf-mauri)                                    | MIT                                 | `ea4224e487db5badf90fdda813657991d4f60dad42a0e6d6ced5a5dd34492e66` |
| بيانات الأحزاب — حفص                       | `assets/quran-metadata/mushaf-elmadina-hafs-assim/hizb.json`     | [Zizwar/mushaf-mauri & forabi/aQuran](https://github.com/Zizwar/mushaf-mauri)                                    | MIT                                 | `67a90367826cbb3d98864b5f6bd3a186579a25f76e87c09e3d959433b90944a9` |
| مواصفات المصحف — حفص                       | `assets/quran-metadata/mushaf-elmadina-hafs-assim/specs.json`    | [Zizwar/mushaf-mauri & forabi/aQuran](https://github.com/Zizwar/mushaf-mauri)                                    | MIT                                 | `af43034d3a2f0ed6865b6014b35ef8c7388c5b4b1e98c992cf0a33c3daa90c43` |
| بيانات السور — حفص                         | `assets/quran-metadata/mushaf-elmadina-hafs-assim/surah.json`    | [Zizwar/mushaf-mauri & forabi/aQuran](https://github.com/Zizwar/mushaf-mauri)                                    | MIT                                 | `60356e108b44857dbd4cb0a94afe428fd967ea66e5db8fc762b47b570cbdbe93` |
| بيانات الأثمان — حفص                       | `assets/quran-metadata/mushaf-elmadina-hafs-assim/thumn.json`    | [Zizwar/mushaf-mauri & forabi/aQuran](https://github.com/Zizwar/mushaf-mauri)                                    | MIT                                 | `91e0d1c8889fb47a6eace5b774303efec544e20f51980d926f23ba1121c7d9c7` |
| بيانات الآيات — ورش                        | `assets/quran-metadata/mushaf-elmadina-warsh-azrak/aya.json`     | [Zizwar/mushaf-mauri & forabi/aQuran](https://github.com/Zizwar/mushaf-mauri)                                    | MIT                                 | `245d0b77df1a62802ea02ed1c016130279b35f6c553eca38ca33e98285e92f74` |
| بيانات الأجزاء — ورش                       | `assets/quran-metadata/mushaf-elmadina-warsh-azrak/chapter.json` | [Zizwar/mushaf-mauri & forabi/aQuran](https://github.com/Zizwar/mushaf-mauri)                                    | MIT                                 | `023f3160a92a3fec2df19fb4808a76154035e39c99dd1b233b26b555cfbfa696` |
| بيانات الأحزاب — ورش                       | `assets/quran-metadata/mushaf-elmadina-warsh-azrak/hizb.json`    | [Zizwar/mushaf-mauri & forabi/aQuran](https://github.com/Zizwar/mushaf-mauri)                                    | MIT                                 | `7c75253dbbb1ba267f0b0a7a73cdca91d73f871728253d18c6b29f6774146548` |
| مواصفات المصحف — ورش                       | `assets/quran-metadata/mushaf-elmadina-warsh-azrak/specs.json`   | [Zizwar/mushaf-mauri & forabi/aQuran](https://github.com/Zizwar/mushaf-mauri)                                    | MIT                                 | `546a4ea58f95753f85687db6ce329b5b01e4f69ee421510eeb41456770abe459` |
| بيانات السور — ورش                         | `assets/quran-metadata/mushaf-elmadina-warsh-azrak/surah.json`   | [Zizwar/mushaf-mauri & forabi/aQuran](https://github.com/Zizwar/mushaf-mauri)                                    | MIT                                 | `60356e108b44857dbd4cb0a94afe428fd967ea66e5db8fc762b47b570cbdbe93` |
| بيانات الأثمان — ورش                       | `assets/quran-metadata/mushaf-elmadina-warsh-azrak/thumn.json`   | [Zizwar/mushaf-mauri & forabi/aQuran](https://github.com/Zizwar/mushaf-mauri)                                    | MIT                                 | `91e0d1c8889fb47a6eace5b774303efec544e20f51980d926f23ba1121c7d9c7` |

## فهارس البحث القرآني

| الاسم                       | الملف                                    | المصدر                                                                   | الترخيص | SHA-256                                                            |
| --------------------------- | ---------------------------------------- | ------------------------------------------------------------------------ | ------- | ------------------------------------------------------------------ |
| فهرس الصرف والجذور القرآنية | `assets/search/quran-morphology.json.gz` | [quran-search-engine](https://www.npmjs.com/package/quran-search-engine) | MIT     | `c21a85e6dcb6dc83d05fdd5d86b903a6f87b449da9944a7e87686dc352622afe` |
| خريطة الكلمات والمرادفات    | `assets/search/word-map.json.gz`         | [quran-search-engine](https://www.npmjs.com/package/quran-search-engine) | MIT     | `acd5ca0e1647b180496f6852db373c51c2cfcc16892a646cd319152f11cef540` |

## التلاوات والتوقيت ومحرك العرض

| الاسم                                   | المرجع                | المصدر                                                                         | الترخيص             |
| --------------------------------------- | --------------------- | ------------------------------------------------------------------------------ | ------------------- |
| محرك عرض المصحف والخطوط وصفحات الروايات | `open-quran-view`     | [adelpro/open-quran-view](https://github.com/adelpro/open-quran-view)          | MIT                 |
| محرك البحث القرآني العربي               | `quran-search-engine` | [quran-search-engine (npm)](https://www.npmjs.com/package/quran-search-engine) | MIT                 |
| التلاوات الصوتية وتوقيت الآيات والكلمات | `MP3Quran v4 API`     | [MP3Quran.net v4 API](https://api.mp3quran.net/v4)                             | MP3Quran Public API |

## الخطوط والأيقونات والمؤثرات

| الاسم                         | المرجع                              | المصدر                                      | الترخيص                   |
| ----------------------------- | ----------------------------------- | ------------------------------------------- | ------------------------- |
| خطوط أميري وتجول العربية      | `Amiri & Tajawal`                   | [Google Fonts](https://fonts.google.com)    | SIL Open Font License 1.1 |
| أيقونات واجهة التطبيق         | `phosphor-react-native`             | [Phosphor Icons](https://phosphoricons.com) | MIT                       |
| الأيقونات التكميلية والشعارات | `Iconify SVG`                       | [Iconify](https://iconify.design/)          | MIT / Apache-2.0          |
| صوت تقليب الصفحات             | `assets/sounds/page-flip-sound.mp3` | [Pixabay](https://pixabay.com)              | Pixabay Content License   |
