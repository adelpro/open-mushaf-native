export type PageFitMode = 'width' | 'height';

export const DEFAULT_PAGE_FIT_MODE: PageFitMode = 'width';

export const PAGE_FIT_MODES: readonly PageFitMode[] = ['width', 'height'];

export const PAGE_FIT_LABELS: readonly string[] = ['حسب العرض', 'حسب الارتفاع'];

export const PAGE_FIT_DESCRIPTIONS: Record<PageFitMode, string> = {
  width:
    'تأخذ الصفحة كامل العرض المتوفر، ويُحسب الطول بنسبة 0.7، مع إمكانية التمرير رأسيًا داخل الصفحة وتقليب الصفحات أفقيًا أثناء القراءة.',
  height:
    'تأخذ الصفحة كامل الارتفاع المتوفر، ويُحسب العرض بنسبة 0.7، مع توزيع الفراغ المتبقي على الجانبين.',
};

export function getPageFitModeIndex(value: PageFitMode): number {
  const index = PAGE_FIT_MODES.indexOf(value);
  return index !== -1 ? index : 0;
}

export function getPageFitModeByIndex(index: number): PageFitMode {
  return PAGE_FIT_MODES[index] ?? DEFAULT_PAGE_FIT_MODE;
}
