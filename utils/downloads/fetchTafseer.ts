import { quranTafseerUrl, type TafseerKey } from '@/constants/TafseerCdn';

import { throwIfAborted } from './coordinator';
import { parseTafseer } from './validation';
/** One transport for online reading and bulk download; cache stays plain JSON. */
export async function fetchTafseerText(
  key: TafseerKey,
  signal?: AbortSignal,
): Promise<string> {
  const url = quranTafseerUrl(key);
  const response = await fetch(url, signal ? { signal } : undefined);
  if (!response.ok)
    throw new Error('HTTP ' + response.status + ' fetching ' + url);
  const raw = await response.text();
  throwIfAborted(signal);
  parseTafseer(raw, key);
  return raw;
}
