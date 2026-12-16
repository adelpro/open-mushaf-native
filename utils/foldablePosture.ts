export type FoldableHingeStatus =
  'closed' | 'partiallyOpen' | 'fullyOpen' | 'unknown';

export type FoldablePosture = 'tabletop' | 'flat' | 'closed' | 'unknown';

export interface FoldablePostureState {
  /** True when the native module reported any hinge state object. */
  available: boolean;
  status: FoldableHingeStatus;
  posture: FoldablePosture;
  angle: number | null;
  isPartiallyOpen: boolean;
}

export interface RawHingeState {
  angle?: number;
  status?: string;
}

export function getFoldablePosture(
  status: FoldableHingeStatus,
): FoldablePosture {
  switch (status) {
    case 'partiallyOpen':
      return 'tabletop';
    case 'fullyOpen':
      return 'flat';
    case 'closed':
      return 'closed';
    default:
      return 'unknown';
  }
}

/**
 * Null-safe normalization for expo-hinge's useHinge() result. On devices
 * without a hinge, unsupported OS versions, or builds lacking the native
 * module, useHinge() returns null and this exposes an inert unknown posture.
 */
export function normalizeFoldablePosture(
  hinge: RawHingeState | null | undefined,
): FoldablePostureState {
  if (!hinge) {
    return {
      available: false,
      status: 'unknown',
      posture: 'unknown',
      angle: null,
      isPartiallyOpen: false,
    };
  }

  const status: FoldableHingeStatus =
    hinge.status === 'closed' ||
    hinge.status === 'partiallyOpen' ||
    hinge.status === 'fullyOpen'
      ? hinge.status
      : 'unknown';
  const angle =
    typeof hinge.angle === 'number' && Number.isFinite(hinge.angle)
      ? hinge.angle
      : null;
  const posture = getFoldablePosture(status);

  return {
    available: true,
    status,
    posture,
    angle,
    isPartiallyOpen: posture === 'tabletop',
  };
}
