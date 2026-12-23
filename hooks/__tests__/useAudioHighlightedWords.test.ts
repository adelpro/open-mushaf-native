import { describe, expect, it, vi } from 'vitest';

import { selectHighlightedWords } from '@/hooks/useAudioHighlightedWords';

vi.mock('open-quran-view/view/rn', () => ({
  getWordIdForAyahPosition: vi.fn().mockResolvedValue(null),
}));

describe('selectHighlightedWords', () => {
  it('never emits a WordLocation without a resolved pack Word.id', () => {
    const result = selectHighlightedWords({
      isAudioVisible: true,
      layout: 'hafs-tanzil-unicode',
      activeSurah: 2,
      activeAya: 282,
      activePosition: 14,
      wordKey: 'hafs-tanzil-unicode:2:282:14',
      cachedId: undefined,
      resolvedWord: null,
    });

    expect(result).toBeUndefined();
  });

  it('holds the previous resolved word in the same ayah while the next word id resolves', () => {
    const result = selectHighlightedWords({
      isAudioVisible: true,
      layout: 'hafs-tanzil-unicode',
      activeSurah: 2,
      activeAya: 282,
      activePosition: 15,
      wordKey: 'hafs-tanzil-unicode:2:282:15',
      cachedId: undefined,
      resolvedWord: {
        key: 'hafs-tanzil-unicode:2:282:14',
        layout: 'hafs-tanzil-unicode',
        surah: 2,
        aya: 282,
        position: 14,
        id: 6123,
      },
    });

    expect(result).toEqual([{ surah: 2, verse: 282, position: 14, id: 6123 }]);
  });

  it('clears the previous word when moving to a different ayah before its id resolves', () => {
    const result = selectHighlightedWords({
      isAudioVisible: true,
      layout: 'hafs-tanzil-unicode',
      activeSurah: 2,
      activeAya: 283,
      activePosition: 1,
      wordKey: 'hafs-tanzil-unicode:2:283:1',
      cachedId: undefined,
      resolvedWord: {
        key: 'hafs-tanzil-unicode:2:282:128',
        layout: 'hafs-tanzil-unicode',
        surah: 2,
        aya: 282,
        position: 128,
        id: 6250,
      },
    });

    expect(result).toBeUndefined();
  });

  it('returns the exact cached word id immediately without waiting for effect resolution', () => {
    const result = selectHighlightedWords({
      isAudioVisible: true,
      layout: 'hafs-tanzil-unicode',
      activeSurah: 2,
      activeAya: 282,
      activePosition: 15,
      wordKey: 'hafs-tanzil-unicode:2:282:15',
      cachedId: 6124,
      resolvedWord: {
        key: 'hafs-tanzil-unicode:2:282:14',
        layout: 'hafs-tanzil-unicode',
        surah: 2,
        aya: 282,
        position: 14,
        id: 6123,
      },
    });

    expect(result).toEqual([{ surah: 2, verse: 282, position: 15, id: 6124 }]);
  });
});
