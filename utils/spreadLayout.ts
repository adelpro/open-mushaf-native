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
