import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const OUTPUT_PATH = path.join(ROOT_DIR, 'assets', 'datasets-metadata.json');

const TAFSEER_ENTRIES = [
  {
    id: 'quran-words',
    name: 'كلمات القرآن (مفردات وتفسير الكلمات)',
    source: 'موقع كلمات القرآن (quran-words.com)',
    url: 'https://quran-words.com',
    license: 'Public Islamic Educational Resource',
  },
  { id: 'earab', name: 'إعراب القرآن' },
  { id: 'maany', name: 'معاني القرآن' },
  { id: 'muyassar', name: 'التفسير الميسر' },
  { id: 'saady', name: 'تفسير السعدي' },
  { id: 'katheer', name: 'تفسير ابن كثير' },
  { id: 'baghawy', name: 'تفسير البغوي' },
  { id: 'qortoby', name: 'تفسير القرطبي' },
  { id: 'tabary', name: 'تفسير الطبري' },
  { id: 'tanweer', name: 'التحرير والتنوير (ابن عاشور)' },
  { id: 'waseet', name: 'التفسير الوسيط (طنطاوي)' },
  { id: 'nozool-wahidy', name: 'أسباب النزول (الواحدي)' },
];

const METADATA_FILES = [
  { file: 'aya.json', label: 'بيانات الآيات' },
  { file: 'chapter.json', label: 'بيانات الأجزاء' },
  { file: 'hizb.json', label: 'بيانات الأحزاب' },
  { file: 'specs.json', label: 'مواصفات المصحف' },
  { file: 'surah.json', label: 'بيانات السور' },
  { file: 'thumn.json', label: 'بيانات الأثمان' },
];

function computeFileInfo(relativePath) {
  const fullPath = path.join(ROOT_DIR, relativePath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing dataset file: ${relativePath}`);
  }
  const buffer = fs.readFileSync(fullPath);
  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
  return {
    file: relativePath.replace(/\\/g, '/'),
    sha256,
    sizeBytes: buffer.length,
  };
}

function buildLocalItem({ id, name, filePath, source, url, license }) {
  const { file, sha256, sizeBytes } = computeFileInfo(filePath);
  return {
    id,
    name,
    file,
    source,
    url,
    license,
    sha256,
    sizeBytes,
  };
}

function buildExternalItem({ id, name, file = null, source, url, license }) {
  return {
    id,
    name,
    file,
    source,
    url,
    license,
    sha256: null,
    sizeBytes: null,
  };
}

export function generateDatasetsMetadata() {
  const categories = [
    {
      id: 'tafaseer',
      title: 'التفاسير وكتب المعاني',
      items: TAFSEER_ENTRIES.map((entry) =>
        buildLocalItem({
          id: entry.id,
          name: entry.name,
          filePath: `cdn/tafaseer/${entry.id}.json.gz`,
          source: entry.source ?? 'مشروع آيات — جامعة الملك سعود',
          url: entry.url ?? 'https://quran.ksu.edu.sa/ayat',
          license: entry.license ?? 'Public Islamic Educational Resource',
        }),
      ),
    },
    {
      id: 'quran-text-metadata',
      title: 'بيانات القرآن والفهارس (JSON)',
      items: [
        buildLocalItem({
          id: 'quran-shared-text',
          name: 'نص القرآن الكريم الموحد',
          filePath: 'assets/quran-metadata/shared/quran.json.gz',
          source: 'Zizwar/mushaf-mauri & forabi/aQuran',
          url: 'https://github.com/Zizwar/mushaf-mauri',
          license: 'MIT',
        }),
        buildLocalItem({
          id: 'surah-info-ar',
          name: 'التعريف بسور القرآن الكريم (معلومات السور)',
          filePath: 'assets/quran-metadata/shared/surah-info-ar.json',
          source:
            'QUL (Quran Foundation) & بطاقات القرآن الكريم (albitaqat.com)',
          url: 'https://qul.tarteel.ai',
          license: 'Public Islamic Educational Resource',
        }),
        ...METADATA_FILES.map((meta) =>
          buildLocalItem({
            id: `hafs-${meta.file.replace('.json', '')}`,
            name: `${meta.label} — حفص`,
            filePath: `assets/quran-metadata/mushaf-elmadina-hafs-assim/${meta.file}`,
            source: 'Zizwar/mushaf-mauri & forabi/aQuran',
            url: 'https://github.com/Zizwar/mushaf-mauri',
            license: 'MIT',
          }),
        ),
        ...METADATA_FILES.map((meta) =>
          buildLocalItem({
            id: `warsh-${meta.file.replace('.json', '')}`,
            name: `${meta.label} — ورش`,
            filePath: `assets/quran-metadata/mushaf-elmadina-warsh-azrak/${meta.file}`,
            source: 'Zizwar/mushaf-mauri & forabi/aQuran',
            url: 'https://github.com/Zizwar/mushaf-mauri',
            license: 'MIT',
          }),
        ),
      ],
    },
    {
      id: 'search-indices',
      title: 'فهارس البحث القرآني',
      items: [
        buildLocalItem({
          id: 'quran-morphology',
          name: 'فهرس الصرف والجذور القرآنية',
          filePath: 'assets/search/quran-morphology.json.gz',
          source: 'quran-search-engine',
          url: 'https://www.npmjs.com/package/quran-search-engine',
          license: 'MIT',
        }),
        buildLocalItem({
          id: 'word-map',
          name: 'خريطة الكلمات والمرادفات',
          filePath: 'assets/search/word-map.json.gz',
          source: 'quran-search-engine',
          url: 'https://www.npmjs.com/package/quran-search-engine',
          license: 'MIT',
        }),
      ],
    },
    {
      id: 'audio-and-rendering',
      title: 'التلاوات والتوقيت ومحرك العرض',
      items: [
        buildExternalItem({
          id: 'open-quran-view',
          name: 'محرك عرض المصحف والخطوط وصفحات الروايات',
          file: 'open-quran-view',
          source: 'adelpro/open-quran-view',
          url: 'https://github.com/adelpro/open-quran-view',
          license: 'MIT',
        }),
        buildExternalItem({
          id: 'quran-search-engine',
          name: 'محرك البحث القرآني العربي',
          file: 'quran-search-engine',
          source: 'quran-search-engine (npm)',
          url: 'https://www.npmjs.com/package/quran-search-engine',
          license: 'MIT',
        }),
        buildExternalItem({
          id: 'mp3quran-v4',
          name: 'التلاوات الصوتية وتوقيت الآيات والكلمات',
          file: 'MP3Quran v4 API',
          source: 'MP3Quran.net v4 API',
          url: 'https://api.mp3quran.net/v4',
          license: 'MP3Quran Public API',
        }),
      ],
    },
    {
      id: 'fonts-icons-media',
      title: 'الخطوط والأيقونات والمؤثرات',
      items: [
        buildExternalItem({
          id: 'google-fonts-amiri-tajawal',
          name: 'خطوط أميري وتجول العربية',
          file: 'Amiri & Tajawal',
          source: 'Google Fonts',
          url: 'https://fonts.google.com',
          license: 'SIL Open Font License 1.1',
        }),
        buildExternalItem({
          id: 'phosphor-icons',
          name: 'أيقونات واجهة التطبيق',
          file: 'phosphor-react-native',
          source: 'Phosphor Icons',
          url: 'https://phosphoricons.com',
          license: 'MIT',
        }),
        buildExternalItem({
          id: 'iconify',
          name: 'الأيقونات التكميلية والشعارات',
          file: 'Iconify SVG',
          source: 'Iconify',
          url: 'https://iconify.design/',
          license: 'MIT / Apache-2.0',
        }),
        buildExternalItem({
          id: 'pixabay-page-flip',
          name: 'صوت تقليب الصفحات',
          file: 'assets/sounds/page-flip-sound.mp3',
          source: 'Pixabay',
          url: 'https://pixabay.com',
          license: 'Pixabay Content License',
        }),
      ],
    },
  ];

  const payload = {
    generatedAt: '2026-12-14',
    categories,
  };

  fs.writeFileSync(
    OUTPUT_PATH,
    `${JSON.stringify(payload, null, 2)}\n`,
    'utf8',
  );
  return payload;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const result = generateDatasetsMetadata();
  const totalItems = result.categories.reduce(
    (sum, cat) => sum + cat.items.length,
    0,
  );
  console.log(
    `Generated assets/datasets-metadata.json (${result.categories.length} categories, ${totalItems} entries).`,
  );
}
