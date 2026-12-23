export type TopMenuActionId =
  | 'fullscreen'
  | 'tracker'
  | 'search'
  | 'navigation'
  | 'audio'
  | 'ahkam'
  | 'bookmarks';

export const MAX_PINNED_TOP_MENU_ACTIONS = 3;

export const DEFAULT_PINNED_TOP_MENU_ACTIONS: TopMenuActionId[] = [
  'fullscreen',
  'tracker',
  'search',
];

export interface TopMenuActionDefinition {
  id: TopMenuActionId;
  label: string;
  accessibilityHint: string;
}

/** Canonical catalog of all reader actions exposed in MoreSheet and pinnable to TopMenuBar. */
export const TOP_MENU_ACTIONS: readonly TopMenuActionDefinition[] = [
  {
    id: 'fullscreen',
    label: 'وضع العرض',
    accessibilityHint:
      'اضغط للتبديل بين الوضع العادي ووضع ملء الشاشة والوضع الغامر',
  },
  {
    id: 'tracker',
    label: 'الورد اليومي',
    accessibilityHint: 'اضغط لفتح متتبع الورد اليومي',
  },
  {
    id: 'search',
    label: 'البحث',
    accessibilityHint: 'اضغط لفتح صفحة البحث في القرآن',
  },
  {
    id: 'navigation',
    label: 'الانتقال السريع',
    accessibilityHint: 'اضغط للانتقال إلى سورة أو صفحة محددة',
  },
  {
    id: 'audio',
    label: 'مشغل التلاوة',
    accessibilityHint: 'اضغط لإظهار أو إخفاء مشغل التلاوة',
  },
  {
    id: 'ahkam',
    label: 'دليل الأحكام',
    accessibilityHint: 'اضغط لإظهار أو إخفاء دليل ألوان أحكام التجويد',
  },
  {
    id: 'bookmarks',
    label: 'العلامات المرجعية',
    accessibilityHint: 'اضغط لفتح صفحة العلامات المرجعية',
  },
] as const;

const VALID_ACTION_IDS = new Set<TopMenuActionId>(
  TOP_MENU_ACTIONS.map((action) => action.id),
);

/**
 * Validates and clamps persisted pinned action ids against the canonical
 * registry, falling back to `DEFAULT_PINNED_TOP_MENU_ACTIONS` if corrupted.
 */
export function sanitizePinnedActions(raw: unknown): TopMenuActionId[] {
  if (!Array.isArray(raw)) {
    return [...DEFAULT_PINNED_TOP_MENU_ACTIONS];
  }

  const seen = new Set<TopMenuActionId>();
  const valid: TopMenuActionId[] = [];
  for (const item of raw) {
    if (
      typeof item === 'string' &&
      VALID_ACTION_IDS.has(item as TopMenuActionId)
    ) {
      const id = item as TopMenuActionId;
      if (!seen.has(id)) {
        seen.add(id);
        valid.push(id);
        if (valid.length >= MAX_PINNED_TOP_MENU_ACTIONS) break;
      }
    }
  }
  return valid;
}

/**
 * Toggles an action in the pinned list while enforcing `MAX_PINNED_TOP_MENU_ACTIONS`.
 */
export function togglePinnedAction(
  current: TopMenuActionId[],
  id: TopMenuActionId,
): { next: TopMenuActionId[]; limitReached: boolean } {
  const clean = sanitizePinnedActions(current);
  if (clean.includes(id)) {
    return {
      next: clean.filter((item) => item !== id),
      limitReached: false,
    };
  }
  if (clean.length >= MAX_PINNED_TOP_MENU_ACTIONS) {
    return {
      next: clean,
      limitReached: true,
    };
  }
  return {
    next: [...clean, id],
    limitReached: false,
  };
}
