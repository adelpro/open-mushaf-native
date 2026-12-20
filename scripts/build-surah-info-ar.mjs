import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const OUTPUT_PATH = path.join(
  ROOT_DIR,
  'assets',
  'quran-metadata',
  'shared',
  'surah-info-ar.json',
);

const QURAN_COM_CHAPTERS_URL =
  'https://api.quran.com/api/v4/chapters?language=ar';
const ALBITAQAT_CARDS_URL =
  'https://raw.githubusercontent.com/rn0x/albitaqat_quran/main/data/quran_cards.json';

const CARD_SECTION_ORDER = [
  { key: 'name_meaning', title: 'معنى الاسم' },
  { key: 'name_reason', title: 'سبب التسمية' },
  { key: 'other_names', title: 'أسماء أخرى للسورة' },
  { key: 'general_purpose', title: 'المقصد العام' },
  { key: 'revelation_reason', title: 'سبب النزول' },
  { key: 'virtue', title: 'فضلها' },
  { key: 'occasions', title: 'مناسباتها' },
];

function cleanScrapedText(input) {
  if (typeof input !== 'string') return '';
  return (
    input
      .replace(/\uF072/g, ' ﷺ ')
      .replace(/\uF074/g, ' رضي الله عنه ')
      .replace(/\uF05D/g, ' ﴿')
      .replace(/\uF05B/g, '﴾ ')
      .replace(/\u00A0/g, ' ')
      // Guard against stray Private Use Area glyphs from scraped PDF text.
      .replace(/[\uE000-\uF8FF]/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/\s+([.,،؛:؟!])/g, '$1')
      .replace(/﴿\s+/g, '﴿')
      .replace(/\s+﴾/g, '﴾')
      .trim()
  );
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'open-mushaf-native-dataset-builder' },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  return res.json();
}

async function main() {
  const [chaptersRes, cardsRes] = await Promise.all([
    fetchJson(QURAN_COM_CHAPTERS_URL),
    fetchJson(ALBITAQAT_CARDS_URL),
  ]);

  const chapters = chaptersRes?.chapters ?? [];
  const cards = Array.isArray(cardsRes) ? cardsRes : (cardsRes?.surahs ?? []);

  if (chapters.length !== 114) {
    throw new Error(
      `Expected 114 chapters from Quran.com, got ${chapters.length}`,
    );
  }
  if (cards.length !== 114) {
    throw new Error(`Expected 114 cards from Al-Bitaqat, got ${cards.length}`);
  }

  const cardByNumber = new Map(cards.map((card) => [card.number, card]));

  const output = chapters
    .slice()
    .sort((a, b) => a.id - b.id)
    .map((chapter) => {
      const card = cardByNumber.get(chapter.id);
      if (!card) {
        throw new Error(`Missing Al-Bitaqat card for surah ${chapter.id}`);
      }
      const cardData = card.card_data ?? {};
      const sections = [];
      for (const spec of CARD_SECTION_ORDER) {
        const rawEntry = cardData[spec.key];
        const content = cleanScrapedText(rawEntry?.content ?? '');
        if (!content) continue;
        const title =
          cleanScrapedText(rawEntry?.title ?? spec.title) || spec.title;
        sections.push({
          id: spec.key,
          title,
          content,
        });
      }

      const pages =
        Array.isArray(chapter.pages) && chapter.pages.length >= 2
          ? [Number(chapter.pages[0]), Number(chapter.pages[1])]
          : [1, 1];

      return {
        number: Number(chapter.id),
        name: cleanScrapedText(chapter.name_arabic ?? card.name_arabic ?? ''),
        revelationPlace:
          chapter.revelation_place === 'madinah' ? 'madinah' : 'makkah',
        revelationOrder: Number(chapter.revelation_order ?? 0),
        versesCount: Number(chapter.verses_count ?? card.ayahs_count ?? 0),
        pages,
        bismillahPre: Boolean(chapter.bismillah_pre),
        sections,
      };
    });

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf8');

  const puaMatches = JSON.stringify(output).match(/[\uE000-\uF8FF]/g);
  console.log(
    `Wrote ${output.length} surahs to ${path.relative(ROOT_DIR, OUTPUT_PATH)} (PUA chars remaining: ${puaMatches?.length ?? 0}).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
