/**
 * Single source of truth for every Mushaf edition and riwaya the app supports.
 *
 * Adding/removing an edition = edit `MUSHAF_EDITIONS` below. All derived
 * types, Arabic labels, page counts, and audio families come from this tuple;
 * nothing else in the codebase should hardcode riwaya data.
 */
export const MUSHAF_EDITIONS = [
  {
    id: 'hafs',
    layout: 'hafs-tanzil-unicode',
    title: 'حفص عن عاصم',
    qari: 'عاصم الكوفي',
    rawi: 'حفص',
    tariq: 'طريق الشاطبية',
    subtitle: 'تجويد',
    fullLabel: 'حفص عن عاصم — تجويد',
    metadataFamily: 'hafs',
    audioFamily: 'hafs',
    pages: 604,
  },
  {
    id: 'hafs-madani',
    layout: 'hafs-madani-unicode',
    title: 'حفص عن عاصم',
    qari: 'عاصم الكوفي',
    rawi: 'حفص',
    tariq: 'طريق الشاطبية',
    subtitle: 'طبعة المدينة',
    fullLabel: 'حفص عن عاصم — طبعة المدينة',
    metadataFamily: 'hafs',
    audioFamily: 'hafs',
    pages: 604,
  },
  {
    id: 'warsh',
    layout: 'warsh-azraq-qud-unicode',
    title: 'ورش عن نافع',
    qari: 'نافع المدني',
    rawi: 'ورش',
    tariq: 'طريق الأزرق (الشاطبية)',
    subtitle: 'تجويد',
    fullLabel: 'ورش عن نافع — طريق الأزرق — تجويد',
    metadataFamily: 'warsh',
    audioFamily: 'warsh',
    pages: 604,
  },
  {
    id: 'warsh-madani',
    layout: 'warsh-azraq-madani-unicode',
    title: 'ورش عن نافع',
    qari: 'نافع المدني',
    rawi: 'ورش',
    tariq: 'طريق الأزرق (الشاطبية)',
    subtitle: 'طبعة المدينة',
    fullLabel: 'ورش عن نافع — طريق الأزرق — طبعة المدينة',
    metadataFamily: 'warsh',
    audioFamily: 'warsh',
    pages: 604,
  },
  {
    id: 'qalun',
    layout: 'qalun-madani-unicode',
    title: 'قالون عن نافع',
    qari: 'نافع المدني',
    rawi: 'قالون',
    tariq: 'طريق أبي نشيط (الشاطبية)',
    subtitle: 'طبعة المدينة',
    fullLabel: 'قالون عن نافع — طبعة المدينة',
    metadataFamily: 'hafs',
    audioFamily: 'qalun',
    pages: 604,
  },
  {
    id: 'duri',
    layout: 'duri-madani-unicode',
    title: 'الدوري عن أبي عمرو',
    qari: 'أبو عمرو البصري',
    rawi: 'الدوري',
    tariq: 'طريق الشاطبية',
    subtitle: 'طبعة المدينة',
    fullLabel: 'الدوري عن أبي عمرو — طبعة المدينة',
    metadataFamily: 'hafs',
    audioFamily: 'duri',
    pages: 604,
  },
  {
    id: 'susi',
    layout: 'susi-madani-unicode',
    title: 'السوسي عن أبي عمرو',
    qari: 'أبو عمرو البصري',
    rawi: 'السوسي',
    tariq: 'طريق الشاطبية',
    subtitle: 'طبعة المدينة',
    fullLabel: 'السوسي عن أبي عمرو — طبعة المدينة',
    metadataFamily: 'hafs',
    audioFamily: 'susi',
    pages: 604,
  },
  {
    id: 'shubah',
    layout: 'shubah-madani-unicode',
    title: 'شعبة عن عاصم',
    qari: 'عاصم الكوفي',
    rawi: 'شعبة',
    tariq: 'طريق الشاطبية',
    subtitle: 'طبعة المدينة',
    fullLabel: 'شعبة عن عاصم — طبعة المدينة',
    metadataFamily: 'hafs',
    audioFamily: 'shubah',
    pages: 604,
  },
  {
    id: 'bazzi',
    layout: 'bazzi-madani-unicode',
    title: 'البزي عن ابن كثير',
    qari: 'ابن كثير المكي',
    rawi: 'البزي',
    tariq: 'طريق الشاطبية',
    subtitle: 'طبعة المدينة',
    fullLabel: 'البزي عن ابن كثير — طبعة المدينة',
    metadataFamily: 'hafs',
    audioFamily: 'bazzi',
    pages: 604,
  },
] as const;

export type MushafEditionId = (typeof MUSHAF_EDITIONS)[number]['id'];
export type MushafEdition = (typeof MUSHAF_EDITIONS)[number];
export type Riwaya = MushafEditionId;
export type SelectedMushafRiwaya = MushafEditionId;
export type RiwayaArabic = (typeof MUSHAF_EDITIONS)[number]['rawi'];
export type AudioRiwayaFamily = (typeof MUSHAF_EDITIONS)[number]['audioFamily'];

export const RIWAYA_ARABIC_LABEL: Record<Riwaya, RiwayaArabic> =
  Object.fromEntries(
    MUSHAF_EDITIONS.map((edition) => [edition.id, edition.rawi]),
  ) as Record<Riwaya, RiwayaArabic>;

export const RIWAYA_PAGE_COUNTS: Record<Riwaya, number> = Object.fromEntries(
  MUSHAF_EDITIONS.map((edition) => [edition.id, edition.pages]),
) as Record<Riwaya, number>;

/** Canonical display order (matches `MUSHAF_EDITIONS` insertion order). */
export const RIWAYAT_LIST: readonly Riwaya[] = MUSHAF_EDITIONS.map(
  (edition) => edition.id,
) as readonly Riwaya[];

export function getMushafEdition(
  value: SelectedMushafRiwaya | undefined,
): MushafEdition {
  return (
    MUSHAF_EDITIONS.find((edition) => edition.id === value) ??
    MUSHAF_EDITIONS[0]
  );
}

/**
 * Resolves the exact MP3Quran recitation family matching the active Mushaf edition.
 */
export function getAudioRiwayaFamily(
  value: SelectedMushafRiwaya | undefined,
): AudioRiwayaFamily {
  return getMushafEdition(value).audioFamily;
}
