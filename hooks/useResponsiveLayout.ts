import { useWindowDimensions } from 'react-native';

import { shouldFillMushafHeight } from '@/utils/mushafScale';
import {
  getContentMaxWidth,
  getSizeClass,
  type WindowSizeClass,
} from '@/utils/responsiveLayout';
import { isTwoPageSpread } from '@/utils/spreadLayout';

export interface ResponsiveLayout {
  width: number;
  height: number;
  isLandscape: boolean;
  sizeClass: WindowSizeClass;
  isExpanded: boolean;
  isSpread: boolean;
  contentMaxWidth: number;
  fillMushafHeight: boolean;
}

/**
 * Single responsive window model for the app. Driven only by live
 * useWindowDimensions() updates so fold/unfold and tablet resizing reflow.
 */
export function useResponsiveLayout(): ResponsiveLayout {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const sizeClass = getSizeClass(width);
  return {
    width,
    height,
    isLandscape,
    sizeClass,
    isExpanded: sizeClass === 'expanded',
    isSpread: isTwoPageSpread(width, height),
    contentMaxWidth: getContentMaxWidth(width),
    fillMushafHeight: shouldFillMushafHeight(width, height),
  };
}
