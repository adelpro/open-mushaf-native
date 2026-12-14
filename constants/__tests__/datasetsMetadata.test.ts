import { describe, expect, it } from 'vitest';

import datasetsMetadata from '@/assets/datasets-metadata.json';

import { TAFSEERS_LIST } from '../TafseerCdn';

describe('datasets-metadata.json', () => {
  it('covers all 12 tafseer entries including restored waseet', () => {
    const tafseerCategory = datasetsMetadata.categories.find(
      (cat) => cat.id === 'tafaseer',
    );
    expect(tafseerCategory).toBeDefined();
    const ids = tafseerCategory?.items.map((item) => item.id) ?? [];
    expect(ids).toHaveLength(12);
    for (const key of TAFSEERS_LIST) {
      expect(ids).toContain(key);
    }
  });

  it('includes valid sha256 for every local dataset file and source/license for every item', () => {
    for (const category of datasetsMetadata.categories) {
      for (const item of category.items) {
        expect(item.name.trim().length).toBeGreaterThan(0);
        expect(item.source.trim().length).toBeGreaterThan(0);
        expect(item.license.trim().length).toBeGreaterThan(0);
        expect(item.url.startsWith('https://')).toBe(true);

        if (
          item.file &&
          (item.file.startsWith('cdn/') || item.file.startsWith('assets/')) &&
          item.id !== 'pixabay-page-flip'
        ) {
          expect(item.sha256).toMatch(/^[a-f0-9]{64}$/);
          expect(typeof item.sizeBytes).toBe('number');
        }
      }
    }
  });
});
