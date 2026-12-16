import { useHinge } from 'expo-hinge';

import {
  type FoldablePostureState,
  normalizeFoldablePosture,
} from '@/utils/foldablePosture';

/**
 * Wraps expo-hinge's useHinge() with null-safe defaults.
 *
 * Intended only for interactions and visual effects (cues, gesture tuning,
 * divider emphasis) - never for layout decisions. expo-hinge exposes no hinge
 * bounds/occlusion, and layout must stay driven by useResponsiveLayout().
 */
export function useFoldablePosture(): FoldablePostureState {
  return normalizeFoldablePosture(useHinge());
}
