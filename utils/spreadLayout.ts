export const TWO_PAGE_MIN_WIDTH = 768;

export function isTwoPageSpread(width: number, height: number): boolean {
  return width >= TWO_PAGE_MIN_WIDTH && width > height;
}

export function getSpreadPages(
  currentPage: number,
  totalPages: number,
): [number] | [number, number] {
  if (totalPages <= 1) return [1];

  const clamped = Math.max(1, Math.min(totalPages, Math.floor(currentPage)));
  const rightPage = clamped % 2 === 1 ? clamped : clamped - 1;
  const leftPage = rightPage + 1;

  if (leftPage <= totalPages) {
    return [rightPage, leftPage];
  }
  return [rightPage];
}

export function stepSpreadPage(
  currentPage: number,
  delta: number,
  isSpread: boolean,
  totalPages: number,
): number {
  const safeTotal = Math.max(1, totalPages);
  const step = delta * (isSpread ? 2 : 1);
  return Math.max(1, Math.min(safeTotal, currentPage + step));
}

export interface SpreadSlot {
  key: string;
  pages: [number] | [number, number];
  isActive: boolean;
}

export function buildSpreadSlots(
  currentPage: number,
  spreadMode: boolean,
  totalPages: number,
): SpreadSlot[] {
  const candidates = [
    {
      page: stepSpreadPage(currentPage, -1, spreadMode, totalPages),
      isActive: false,
    },
    { page: currentPage, isActive: true },
    {
      page: stepSpreadPage(currentPage, 1, spreadMode, totalPages),
      isActive: false,
    },
  ];

  const byKey = new Map<string, SpreadSlot>();
  for (const item of candidates) {
    const pages: [number] | [number, number] = spreadMode
      ? getSpreadPages(item.page, totalPages)
      : [item.page];
    const key = pages.join('-');
    const existing = byKey.get(key);
    if (!existing || item.isActive) {
      byKey.set(key, { key, pages, isActive: item.isActive });
    }
  }

  return Array.from(byKey.values());
}
