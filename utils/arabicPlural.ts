export interface ArabicNounForms {
  /** Exact count === 1 (e.g. "آية واحدة", "حزب واحد"). */
  one: string;
  /** Exact count === 2 (e.g. "آيتان", "حزبان"). */
  two: string;
  /** Count % 100 in 3..10 (e.g. "آيات", "أحزاب"). */
  few: string;
  /** Count % 100 in 11..99 (e.g. "آية", "حزبًا"). */
  many: string;
  /** Count % 100 in 0..2 for >= 100 (e.g. "آية", "حزب"). */
  other: string;
  /** Singular unit for non-integer counts (e.g. "1.5 حزب"). Defaults to `other`. */
  fractional?: string;
  /** Optional custom string for 0. Defaults to `0 ${few}`. */
  zero?: string;
}

export const ARABIC_NOUNS = {
  ayah: {
    one: 'آية واحدة',
    two: 'آيتان',
    few: 'آيات',
    many: 'آية',
    other: 'آية',
  },
  page: {
    one: 'صفحة واحدة',
    two: 'صفحتان',
    few: 'صفحات',
    many: 'صفحة',
    other: 'صفحة',
  },
  surah: {
    one: 'سورة واحدة',
    two: 'سورتان',
    few: 'سور',
    many: 'سورة',
    other: 'سورة',
  },
  result: {
    one: 'نتيجة واحدة',
    two: 'نتيجتان',
    few: 'نتائج',
    many: 'نتيجة',
    other: 'نتيجة',
  },
  hizb: {
    one: 'حزب واحد',
    two: 'حزبان',
    few: 'أحزاب',
    many: 'حزبًا',
    other: 'حزب',
    fractional: 'حزب',
  },
  juz: {
    one: 'جزء واحد',
    two: 'جزءان',
    few: 'أجزاء',
    many: 'جزءًا',
    other: 'جزء',
    fractional: 'جزء',
  },
  day: {
    one: 'يوم واحد',
    two: 'يومان',
    few: 'أيام',
    many: 'يومًا',
    other: 'يوم',
    fractional: 'يوم',
  },
  book: {
    one: 'كتاب واحد',
    two: 'كتابان',
    few: 'كتب',
    many: 'كتابًا',
    other: 'كتاب',
  },
} as const satisfies Record<string, ArabicNounForms>;

/**
 * Formats a numeric count with grammatically accurate Arabic singular, dual,
 * few (3–10), many (11–99), and hundred/other forms.
 */
export function formatArabicCount(
  count: number,
  noun: ArabicNounForms,
): string {
  if (!Number.isInteger(count)) {
    return `${count.toFixed(1)} ${noun.fractional ?? noun.other}`;
  }

  const abs = Math.abs(count);
  if (abs === 0) return noun.zero ?? `0 ${noun.few}`;
  if (abs === 1) return noun.one;
  if (abs === 2) return noun.two;

  const mod100 = abs % 100;
  if (mod100 >= 3 && mod100 <= 10) {
    return `${count} ${noun.few}`;
  }
  if (mod100 >= 11 && mod100 <= 99) {
    return `${count} ${noun.many}`;
  }
  return `${count} ${noun.other}`;
}
