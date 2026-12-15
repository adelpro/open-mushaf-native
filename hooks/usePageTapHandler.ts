import { useCallback } from 'react';

import { useAtomValue, useSetAtom } from 'jotai/react';

import { useNotification } from '@/Context/NotificationProvider';
import { topMenuState } from '@/jotai/atoms';
import { wasRecentWordLongPress } from '@/utils/readerGestures';

/**
 * Mushaf page tap handler (T24 / T13 semantics):
 * when the top menu or any notification is visible, hide the menu and dismiss
 * the notifications; otherwise show the top menu. A tap that follows a word
 * long-press is ignored so the tafseer sheet does not open the menu.
 */
export function usePageTapHandler() {
  const showTopMenu = useAtomValue(topMenuState);
  const setShowTopMenu = useSetAtom(topMenuState);
  const { notifications, dismissAll } = useNotification();

  return useCallback(() => {
    if (wasRecentWordLongPress()) return;
    if (showTopMenu || notifications.length > 0) {
      setShowTopMenu(false);
      if (notifications.length > 0) dismissAll();
      return;
    }
    setShowTopMenu(true);
  }, [showTopMenu, notifications.length, setShowTopMenu, dismissAll]);
}
