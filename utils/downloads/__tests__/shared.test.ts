import { describe, expect, it } from 'vitest';

import { quranTafseerUrl, TAFSEER_CDN_BASE } from '@/constants/TafseerCdn';

import { formatBytes } from '../shared';
import { resourceKeyOf, resourceLabel } from '../types';

describe('downloads shared helpers & CDN URLs', () => {
  it('formats byte counts across bytes, KB, MB, and GB', () => {
    expect(formatBytes(512)).toBe('512 بايت');
    expect(formatBytes(2048)).toBe('2.0 ك.ب');
    expect(formatBytes(3 * 1024 * 1024)).toBe('3.0 م.ب');
    expect(formatBytes(2.5 * 1024 * 1024 * 1024)).toBe('2.50 ج.ب');
  });

  it('builds stable resource keys and labels for tafseer', () => {
    expect(resourceKeyOf({ kind: 'tafseer', key: 'muyassar' })).toBe(
      'tafseer:muyassar',
    );
    expect(resourceLabel({ kind: 'tafseer', key: 'muyassar' })).toBe(
      'muyassar',
    );
  });

  it('builds pinned jsDelivr URL for tafseer gzipped JSON', () => {
    expect(quranTafseerUrl('nozool-wahidy')).toBe(
      `${TAFSEER_CDN_BASE}/nozool-wahidy.json.gz`,
    );
  });
});
