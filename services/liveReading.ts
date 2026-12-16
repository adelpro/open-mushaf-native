import type { LiveReadingProps } from '@/widgets/types';

export async function syncLiveReading(
  _props: LiveReadingProps,
  _enabled: boolean,
): Promise<boolean> {
  return true;
}
