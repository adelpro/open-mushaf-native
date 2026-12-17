import { type ComponentRef, useCallback, useEffect, useRef } from 'react';
import { Platform, type View } from 'react-native';

import type { WordClickedData } from 'open-quran-view/core';

const LONG_PRESS_MS = 500;
const MOVE_TOLERANCE_PX = 12;

interface PressState {
  active: boolean;
  startTime: number;
  startX: number;
  startY: number;
  moved: boolean;
  pendingClickLong: boolean;
}

/**
 * react-native-web's Text ignores `onLongPress` and only maps `onPress` to a
 * DOM click, so open-quran-view's word long press never fires on web.
 *
 * This hook measures pointer hold time over a container. Short clicks on a
 * word are stopped before reaching the library's `onWordPress` handler, while
 * a held click is let through so `onWordLongPress` runs. Native platforms
 * return an empty prop bag and keep using the library's own long press.
 */
export function useWebWordLongPress(
  onLongPress: (data: WordClickedData) => void,
) {
  const containerRef = useRef<ComponentRef<typeof View>>(null);
  const pressRef = useRef<PressState>({
    active: false,
    startTime: 0,
    startX: 0,
    startY: 0,
    moved: false,
    pendingClickLong: false,
  });

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = containerRef.current as unknown as HTMLElement | null;
    if (!node || typeof node.addEventListener !== 'function') return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node) || !node.contains(target)) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      pressRef.current = {
        active: true,
        startTime: performance.now(),
        startX: event.clientX,
        startY: event.clientY,
        moved: false,
        pendingClickLong: false,
      };
    };

    const onPointerMove = (event: PointerEvent) => {
      const press = pressRef.current;
      if (!press.active || press.moved) return;
      const dx = event.clientX - press.startX;
      const dy = event.clientY - press.startY;
      if (Math.hypot(dx, dy) > MOVE_TOLERANCE_PX) {
        press.moved = true;
      }
    };

    const finishPress = () => {
      const press = pressRef.current;
      if (!press.active) return;
      press.active = false;
      press.pendingClickLong =
        !press.moved && performance.now() - press.startTime >= LONG_PRESS_MS;
    };

    const cancelPress = () => {
      const press = pressRef.current;
      press.active = false;
      press.pendingClickLong = false;
    };

    const onClickCapture = (event: MouseEvent) => {
      const press = pressRef.current;
      if (press.pendingClickLong) {
        press.pendingClickLong = false;
        return;
      }
      // Short clicks are only used to toggle the reader menu via the tap
      // gesture; never let them reach the library's word press handler.
      event.stopPropagation();
      event.preventDefault();
    };

    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('pointermove', onPointerMove, true);
    window.addEventListener('pointerup', finishPress, true);
    window.addEventListener('pointercancel', cancelPress, true);
    node.addEventListener('click', onClickCapture, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('pointermove', onPointerMove, true);
      window.removeEventListener('pointerup', finishPress, true);
      window.removeEventListener('pointercancel', cancelPress, true);
      node.removeEventListener('click', onClickCapture, true);
    };
  }, []);

  const onWordPress = useCallback(
    (data: WordClickedData) => {
      onLongPress(data);
    },
    [onLongPress],
  );

  return {
    containerRef,
    webWordPressProps:
      Platform.OS === 'web'
        ? { onWordPress }
        : ({} as { onWordPress?: (data: WordClickedData) => void }),
  };
}
