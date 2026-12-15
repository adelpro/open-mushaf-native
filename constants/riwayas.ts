/**
 * Single source of truth for every riwaya the app supports.
 *
 * Adding/removing a riwaya = edit one place. The type, Arabic label,
 * CDN upstream path, and page-count maps are all derived from the
 * `RIWAYAS` tuple below; nothing else in the codebase should hardcode
 * riwaya data.
 */
export const RIWAYAS = [
  {
    id: 'hafs',
    arabic: 'حفص',
    upstream: 'hafs/kfqc',
    pages: 604,
  },
  {
    id: 'warsh',
    arabic: 'ورش',
    upstream: 'warsh/kfqc',
    pages: 604,
  },
  {
    id: 'qalon-kfqc',
    arabic: 'قالون',
    upstream: 'qalon/kfqc',
    pages: 604,
  },
  {
    id: 'qalon-libya-awqaf',
    arabic: 'قالون الليبي',
    upstream: 'qalon/libya-awqaf',
    pages: 612,
  },
  {
    id: 'douri-kfqc',
    arabic: 'الدوري',
    upstream: 'douri/kfqc',
    pages: 604,
  },
  {
    id: 'shubah-kfqc',
    arabic: 'شعبة',
    upstream: 'shubah/kfqc',
    pages: 604,
  },
] as const;

export type Riwaya = (typeof RIWAYAS)[number]['id'];
export type RiwayaArabic = (typeof RIWAYAS)[number]['arabic'];

export const RIWAYA_ARABIC_LABEL: Record<Riwaya, string> = Object.fromEntries(
  RIWAYAS.map((r) => [r.id, r.arabic]),
) as Record<Riwaya, string>;

export const RIWAYA_TO_UPSTREAM_PATH: Record<Riwaya, string> =
  Object.fromEntries(RIWAYAS.map((r) => [r.id, r.upstream])) as Record<
    Riwaya,
    string
  >;

/** Page count per riwaya. `qalon-libya-awqaf` is the only non-604 edition. */
export const RIWAYA_PAGE_COUNTS: Record<Riwaya, number> = Object.fromEntries(
  RIWAYAS.map((r) => [r.id, r.pages]),
) as Record<Riwaya, number>;

/** Canonical display order (matches `RIWAYAS` insertion order). */
export const RIWAYAT_LIST: readonly Riwaya[] = RIWAYAS.map(
  (r) => r.id,
) as readonly Riwaya[];

/**
 * Interactive Mushaf reading editions bundled for React Native + Web in `open-quran-view`.
 *
 * Note: Additional upstream editions in `open-quran-view` (`qalun`, `duri`, `susi`,
 * `shubah`, `bazzi`) currently ship with `platforms.rn: false` and `bundled: false`
 * and have no remote mobile loader in `open-quran-view@1.0.0-rc.1`.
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
] as const;

export type MushafEditionId = (typeof MUSHAF_EDITIONS)[number]['id'];
export type MushafEdition = (typeof MUSHAF_EDITIONS)[number];
export type SelectedMushafRiwaya = Riwaya | MushafEditionId;

export function getMushafEdition(
  value: SelectedMushafRiwaya | undefined,
): MushafEdition {
  return (
    MUSHAF_EDITIONS.find((edition) => edition.id === value) ??
    MUSHAF_EDITIONS[0]
  );
}
