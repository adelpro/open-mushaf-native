import { listFontVariants } from 'open-quran-view/core';
import {
  type NumberingSystem,
  type OrnamentChoice,
  type SurahNameFontId,
} from 'open-quran-view/view/rn';

export interface MushafViewOption<T extends string> {
  id: T;
  label: string;
  description: string;
}

export const NUMBERING_SYSTEM_OPTIONS: readonly MushafViewOption<NumberingSystem>[] =
  [
    {
      id: 'auto',
      label: 'تلقائي',
      description: 'حسب لغة الجهاز',
    },
    {
      id: 'arab',
      label: 'أرقام عربية (١٢٣)',
      description: 'الأرقام المشرقية التقليدية',
    },
    {
      id: 'arabext',
      label: 'أرقام ممتدة (۱۲۳)',
      description: 'الأرقام الفارسية والأردية',
    },
    {
      id: 'latn',
      label: 'أرقام غربية (123)',
      description: 'الأرقام اللاتينية',
    },
  ];

/**
 * Ornament styles that ship rasterised assets in `open-quran-view`'s RN
 * bundle (`mushaf-hafs-madinah-mumtaza`, `mushaf-warsh`, `mushaf-qalon`,
 * `mushaf-douri`, `mushaf-sousi`, and `mushaf-shubah`), plus `'auto'` and `'none'`.
 */
export const ORNAMENT_STYLE_OPTIONS: readonly MushafViewOption<OrnamentChoice>[] =
  [
    {
      id: 'auto',
      label: 'تلقائي',
      description: 'حسب الرواية المختارة',
    },
    {
      id: 'mushaf-hafs-madinah-mumtaza',
      label: 'زخرفة المدينة (حفص)',
      description: 'إطار عناوين مصحف المدينة',
    },
    {
      id: 'mushaf-warsh',
      label: 'زخرفة ورش',
      description: 'إطار عناوين مصحف ورش',
    },
    {
      id: 'mushaf-qalon',
      label: 'زخرفة قالون',
      description: 'إطار عناوين مصحف قالون',
    },
    {
      id: 'mushaf-douri',
      label: 'زخرفة الدوري',
      description: 'إطار عناوين مصحف الدوري',
    },
    {
      id: 'mushaf-sousi',
      label: 'زخرفة السوسي',
      description: 'إطار عناوين مصحف السوسي',
    },
    {
      id: 'mushaf-shubah',
      label: 'زخرفة شعبة',
      description: 'إطار عناوين مصحف شعبة',
    },
    {
      id: 'none',
      label: 'دون زخرفة',
      description: 'عرض اسم السورة دون إطار',
    },
  ];

export const SURAH_NAME_FONT_OPTIONS: readonly MushafViewOption<SurahNameFontId>[] =
  [
    {
      id: 'v4',
      label: 'مصحف V4',
      description: 'خط أسماء السور الافتراضي',
    },
    {
      id: 'v2',
      label: 'مجمع الملك فهد V2',
      description: 'خط عناوين السور الكلاسيكي',
    },
    {
      id: 'qul',
      label: 'خط QUL للعناوين',
      description: 'خط عناوين بديل (الفاتحة تلقائيًا V4)',
    },
  ];

export function getNumberingSystemLabel(id: NumberingSystem): string {
  return (
    NUMBERING_SYSTEM_OPTIONS.find((item) => item.id === id)?.label ?? 'تلقائي'
  );
}

export function getOrnamentStyleLabel(id: OrnamentChoice): string {
  return (
    ORNAMENT_STYLE_OPTIONS.find((item) => item.id === id)?.label ?? 'تلقائي'
  );
}

export function getSurahNameFontLabel(id: SurahNameFontId): string {
  return (
    SURAH_NAME_FONT_OPTIONS.find((item) => item.id === id)?.label ?? 'مصحف V4'
  );
}

/**
 * Arabic display names for the `open-quran-view` text faces. Unknown ids fall
 * back to the library's own label.
 */
const MUSHAF_FONT_LABELS: Record<
  string,
  { label: string; description: string }
> = {
  'kfgqpc-hafs-v30': {
    label: 'مجمع الملك فهد — حفص',
    description: 'خط مصحف المدينة المطبوع (حفص V3)',
  },
  'kfgqpc-warsh-v30': {
    label: 'مجمع الملك فهد — ورش',
    description: 'خط مصحف المدينة المطبوع (ورش V3)',
  },
  'kfgqpc-qalun-v30': {
    label: 'مجمع الملك فهد — قالون',
    description: 'خط مصحف المدينة المطبوع (قالون V3)',
  },
  'kfgqpc-douri-v20': {
    label: 'مجمع الملك فهد — الدوري',
    description: 'خط مصحف المدينة المطبوع (الدوري V2)',
  },
  'kfgqpc-susi-v30': {
    label: 'مجمع الملك فهد — السوسي',
    description: 'خط مصحف المدينة المطبوع (السوسي V3)',
  },
  'kfgqpc-shubah-v30': {
    label: 'مجمع الملك فهد — شعبة',
    description: 'خط مصحف المدينة المطبوع (شعبة V3)',
  },
  'kfgqpc-bazzi-v30': {
    label: 'مجمع الملك فهد — البزي',
    description: 'خط مصحف المدينة المطبوع (البزي V3)',
  },
  amiri: {
    label: 'أميري',
    description: 'خط أميري الكلاسيكي',
  },
  'scheherazade-new': {
    label: 'شهرزاد الجديد',
    description: 'خط شهرزاد',
  },
  'noto-naskh-arabic': {
    label: 'نوتو نسخ',
    description: 'خط نوتو النسخي',
  },
};

export const DEFAULT_FONT_VARIANT_ID = 'default';

/** Options for the active layout's word-text face (T23). */
export function getMushafFontOptions(
  layout: string,
): MushafViewOption<string>[] {
  return [
    {
      id: DEFAULT_FONT_VARIANT_ID,
      label: 'الخط الافتراضي',
      description: 'خط الطبعة المعتمد',
    },
    ...listFontVariants(layout).map((variant) => ({
      id: variant.id,
      label: MUSHAF_FONT_LABELS[variant.id]?.label ?? variant.label,
      description:
        MUSHAF_FONT_LABELS[variant.id]?.description ?? variant.family,
    })),
  ];
}

/** True when the layout has a real choice (more than one shipped face). */
export function hasMushafFontChoice(layout: string): boolean {
  return listFontVariants(layout).length > 1;
}

export function getMushafFontLabel(
  layout: string,
  variantId: string | undefined,
): string {
  const chosen =
    variantId && variantId !== DEFAULT_FONT_VARIANT_ID
      ? variantId
      : DEFAULT_FONT_VARIANT_ID;
  const options = getMushafFontOptions(layout);
  return (
    options.find((option) => option.id === chosen)?.label ?? options[0].label
  );
}
