import React, { useRef, useState } from 'react';

import { getSharedFitScale } from '@/utils/mushafScale';

export interface SharedFitScaleProps {
  fitScaleOverride?: number;
  onFitScale: (scale: number) => void;
}

/**
 * Gives all mounted spread pages one shared fit scale so their 15-line text
 * blocks have equal height. Each OpenQuranViewRN reports its own measured
 * fitScale; once every page in the current window reports, all pages use the
 * smallest scale seen for this layout/font so text height never jumps back up
 * while swiping between spreads.
 */
export function SharedFitScaleGroup({
  requiredPages,
  resetKey,
  children,
}: {
  requiredPages: readonly number[];
  resetKey: string;
  children: (
    getScaleProps: (page: number) => SharedFitScaleProps,
  ) => React.ReactNode;
}) {
  const [state, setState] = useState<{
    key: string;
    scales: Record<number, number>;
  }>({ key: resetKey, scales: {} });
  const callbacksRef = useRef(new Map<number, (scale: number) => void>());
  const resetKeyRef = useRef(resetKey);
  resetKeyRef.current = resetKey;

  const getScaleProps = (page: number): SharedFitScaleProps => {
    let onFitScale = callbacksRef.current.get(page);
    if (!onFitScale) {
      onFitScale = (scale: number) => {
        setState((previous) => {
          const key = resetKeyRef.current;
          const scales = previous.key === key ? previous.scales : {};
          if (previous.key === key && scales[page] === scale) {
            return previous;
          }
          return { key, scales: { ...scales, [page]: scale } };
        });
      };
      callbacksRef.current.set(page, onFitScale);
    }
    const scales = state.key === resetKey ? state.scales : {};
    const sharedScale = getSharedFitScale(requiredPages, scales);
    return {
      ...(sharedScale !== undefined ? { fitScaleOverride: sharedScale } : {}),
      onFitScale,
    };
  };

  return <>{children(getScaleProps)}</>;
}
