import ReadingLiveActivity from '@/widgets/ReadingLiveActivity';
import type { LiveReadingProps } from '@/widgets/types';

export async function syncLiveReading(
  props: LiveReadingProps,
  enabled: boolean,
): Promise<boolean> {
  try {
    const instances = ReadingLiveActivity.getInstances();
    if (!enabled) {
      await Promise.all(instances.map((instance) => instance.end('immediate')));
      return true;
    }
    if (instances.length === 0) {
      ReadingLiveActivity.start(props, props.deepLink);
      return true;
    }
    const [first, ...extras] = instances;
    await first.update(props);
    await Promise.all(extras.map((instance) => instance.end('immediate')));
    return true;
  } catch (error) {
    console.warn('Failed to sync Live Activity', error);
    return false;
  }
}
