import { layoutHasAhkam } from 'open-quran-view/core';

export type AhkamAvailability = 'available' | 'disabled' | 'unsupported';

/**
 * Resolves whether the Ahkam color legend can open for the active layout and
 * user toggle. Always keys off the layout id so print-only editions
 * (`hafs-madani-unicode`, `warsh-azraq-madani-unicode`) report `'unsupported'`.
 */
export function getAhkamAvailability(
  layout: string,
  ahkamEnabled: boolean,
): AhkamAvailability {
  if (!layoutHasAhkam(layout)) {
    return 'unsupported';
  }
  return ahkamEnabled ? 'available' : 'disabled';
}
