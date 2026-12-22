import {
  LIVE_READING_CHANNEL_ID,
  setupLiveReadingChannel,
} from '@/utils/notifications';
import ReadingNotification from '@/widgets/ReadingNotification';
import type { LiveReadingProps } from '@/widgets/types';

const LIVE_NOTIFICATION_ID = 'reading-live';

function buildOptions(props: LiveReadingProps) {
  return {
    channelId: LIVE_READING_CHANNEL_ID,
    title: 'المصحف المفتوح',
    text: `${props.surahName} • صفحة ${props.page} • الحزب ${props.hizb}`,
    ongoing: true,
    autoCancel: false,
    alertOnlyOnce: true,
    url: props.deepLink,
    color: props.palette.light.accent,
  };
}

export async function syncLiveReading(
  props: LiveReadingProps,
  enabled: boolean,
): Promise<boolean> {
  try {
    const existing = await ReadingNotification.get(LIVE_NOTIFICATION_ID);
    if (!enabled) {
      if (existing) {
        await existing.cancel();
      }
      return true;
    }
    await setupLiveReadingChannel();
    const options = buildOptions(props);
    if (existing) {
      await existing.update(props, options);
      return true;
    }
    await ReadingNotification.post(props, {
      ...options,
      id: LIVE_NOTIFICATION_ID,
    });
    return true;
  } catch (error) {
    console.warn('Failed to sync reading notification', error);
    return false;
  }
}
