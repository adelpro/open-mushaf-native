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
 * Only ornament styles that ship rasterised assets in `open-quran-view`'s RN
 * bundle (`mushaf-hafs-madinah-mumtaza` and `mushaf-warsh`), plus `'auto'` and `'none'`.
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
      id: 'none',
      label: 'بدون زخرفة',
      description: 'عرض اسم السورة بدون إطار',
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
