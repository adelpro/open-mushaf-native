/**
 * Single source of truth for every riwaya the app supports.
 *
 * Adding/removing a riwaya = edit one place. The type, Arabic label,
 * and page-count maps are all derived from the `RIWAYAS` tuple below;
 * nothing else in the codebase should hardcode riwaya data.
 */
export const RIWAYAS = [
  {
    id: 'hafs',
    arabic: 'حفص',
    pages: 604,
  },
  {
    id: 'warsh',
    arabic: 'ورش',
    pages: 604,
  },
  {
    id: 'qalon-kfqc',
    arabic: 'قالون',
    pages: 604,
  },
  {
    id: 'qalon-libya-awqaf',
    arabic: 'قالون الليبي',
    pages: 612,
  },
  {
    id: 'douri-kfqc',
    arabic: 'الدوري',
    pages: 604,
  },
  {
    id: 'shubah-kfqc',
    arabic: 'شعبة',
    pages: 604,
  },
] as const;

export type Riwaya = (typeof RIWAYAS)[number]['id'];
export type RiwayaArabic = (typeof RIWAYAS)[number]['arabic'];

export const RIWAYA_ARABIC_LABEL: Record<Riwaya, string> = Object.fromEntries(
  RIWAYAS.map((r) => [r.id, r.arabic]),
) as Record<Riwaya, string>;

/** Page count per riwaya. `qalon-libya-awqaf` is the only non-604 edition. */
export const RIWAYA_PAGE_COUNTS: Record<Riwaya, number> = Object.fromEntries(
  RIWAYAS.map((r) => [r.id, r.pages]),
) as Record<Riwaya, number>;

/** Canonical display order (matches `RIWAYAS` insertion order). */
export const RIWAYAT_LIST: readonly Riwaya[] = RIWAYAS.map(
  (r) => r.id,
) as readonly Riwaya[];

/**
 * Interactive Mushaf reading editions bundled for React Native + Web in
 * `open-quran-view@1.1.0-rc.2` (all 9 layouts ship as compressed per-page packs).
 */
export const MUSHAF_EDITIONS = [
  {
    id: 'hafs',
    layout: 'hafs-tanzil-unicode',
    title: 'حفص عن عاصم',
    subtitle: 'تجويد',
    fullLabel: 'حفص عن عاصم — تجويد',
    metadataFamily: 'hafs',
  },
  {
    id: 'hafs-madani',
    layout: 'hafs-madani-unicode',
    title: 'حفص عن عاصم',
    subtitle: 'طبعة المدينة',
    fullLabel: 'حفص عن عاصم — طبعة المدينة',
    metadataFamily: 'hafs',
  },
  {
    id: 'warsh',
    layout: 'warsh-azraq-qud-unicode',
    title: 'ورش عن نافع (الأزرق)',
    subtitle: 'تجويد',
    fullLabel: 'ورش عن نافع (الأزرق) — تجويد',
    metadataFamily: 'warsh',
  },
  {
    id: 'warsh-madani',
    layout: 'warsh-azraq-madani-unicode',
    title: 'ورش عن نافع (الأزرق)',
    subtitle: 'طبعة المدينة',
    fullLabel: 'ورش عن نافع (الأزرق) — طبعة المدينة',
    metadataFamily: 'warsh',
  },
  {
    id: 'qalun',
    layout: 'qalun-madani-unicode',
    title: 'قالون عن نافع',
    subtitle: 'طبعة المدينة',
    fullLabel: 'قالون عن نافع — طبعة المدينة',
    metadataFamily: 'hafs',
  },
  {
    id: 'duri',
    layout: 'duri-madani-unicode',
    title: 'الدوري عن أبي عمرو',
    subtitle: 'طبعة المدينة',
    fullLabel: 'الدوري عن أبي عمرو — طبعة المدينة',
    metadataFamily: 'hafs',
  },
  {
    id: 'susi',
    layout: 'susi-madani-unicode',
    title: 'السوسي عن أبي عمرو',
    subtitle: 'طبعة المدينة',
    fullLabel: 'السوسي عن أبي عمرو — طبعة المدينة',
    metadataFamily: 'hafs',
  },
  {
    id: 'shubah',
    layout: 'shubah-madani-unicode',
    title: 'شعبة عن عاصم',
    subtitle: 'طبعة المدينة',
    fullLabel: 'شعبة عن عاصم — طبعة المدينة',
    metadataFamily: 'hafs',
  },
  {
    id: 'bazzi',
    layout: 'bazzi-madani-unicode',
    title: 'البزي عن ابن كثير',
    subtitle: 'طبعة المدينة',
    fullLabel: 'البزي عن ابن كثير — طبعة المدينة',
    metadataFamily: 'hafs',
  },
] as const;

export type MushafEditionId = (typeof MUSHAF_EDITIONS)[number]['id'];
export type MushafEdition = (typeof MUSHAF_EDITIONS)[number];
export type SelectedMushafRiwaya = Riwaya | MushafEditionId;

const LEGACY_EDITION_ALIASES: Partial<Record<Riwaya, MushafEditionId>> = {
  'qalon-kfqc': 'qalun',
  'douri-kfqc': 'duri',
  'shubah-kfqc': 'shubah',
};

export function getMushafEdition(
  value: SelectedMushafRiwaya | undefined,
): MushafEdition {
  const normalized = value
    ? (LEGACY_EDITION_ALIASES[value as Riwaya] ?? value)
    : undefined;
  return (
    MUSHAF_EDITIONS.find((edition) => edition.id === normalized) ??
    MUSHAF_EDITIONS[0]
  );
}
