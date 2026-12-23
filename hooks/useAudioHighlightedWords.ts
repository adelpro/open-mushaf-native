import { useEffect, useMemo, useState } from 'react';

import {
  getWordIdForAyahPosition,
  type MushafLayout,
  type WordLocation,
} from 'open-quran-view/view/rn';

import type { AudioActiveWord } from '@/jotai/atoms';

const MAX_CACHE_ENTRIES = 2000;
const wordIdCache = new Map<string, number>();

function makeWordKey(
  layout: MushafLayout,
  surah: number,
  aya: number,
  position: number,
): string {
  return `${layout}:${surah}:${aya}:${position}`;
}

function cacheWordId(key: string, id: number): void {
  if (wordIdCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = wordIdCache.keys().next().value;
    if (oldestKey !== undefined) {
      wordIdCache.delete(oldestKey);
    }
  }
  wordIdCache.set(key, id);
}

/**
 * Pure helper exposed for unit testing: selects the exact `WordLocation` to
 * pass to `OpenQuranViewRN` without ever emitting a position-only location
 * (because pack `Word.position` restarts on every line and would briefly flash
 * the wrong word before the pack-unique `Word.id` resolves).
 */
export function selectHighlightedWords(params: {
  isAudioVisible: boolean;
  layout: MushafLayout;
  activeSurah: number | undefined;
  activeAya: number | undefined;
  activePosition: number | undefined;
  wordKey: string | null;
  cachedId: number | undefined;
  resolvedWord: {
    key: string;
    layout: MushafLayout;
    surah: number;
    aya: number;
    position: number;
    id: number;
  } | null;
}): WordLocation[] | undefined {
  const {
    isAudioVisible,
    layout,
    activeSurah,
    activeAya,
    activePosition,
    wordKey,
    cachedId,
    resolvedWord,
  } = params;

  if (
    !isAudioVisible ||
    activeSurah == null ||
    activeAya == null ||
    activePosition == null ||
    !wordKey
  ) {
    return undefined;
  }

  const exactId =
    cachedId ??
    (resolvedWord && resolvedWord.key === wordKey
      ? resolvedWord.id
      : undefined);

  if (exactId != null) {
    return [
      {
        surah: activeSurah,
        verse: activeAya,
        position: activePosition,
        id: exactId,
      },
    ];
  }

  // While the next word's pack ID resolves asynchronously, keep highlighting
  // the last resolved word in the same ayah instead of falling back to a
  // line-local position (which flashes an unrelated word on another line).
  if (
    resolvedWord &&
    resolvedWord.layout === layout &&
    resolvedWord.surah === activeSurah &&
    resolvedWord.aya === activeAya
  ) {
    return [
      {
        surah: resolvedWord.surah,
        verse: resolvedWord.aya,
        position: resolvedWord.position,
        id: resolvedWord.id,
      },
    ];
  }

  return undefined;
}

/**
 * Resolves the pack-unique `Word.id` for the currently recited word so
 * `OpenQuranViewRN` highlights the exact token across multi-line/multi-page ayahs.
 */
export function useAudioHighlightedWords(
  isAudioVisible: boolean,
  activeAudioWord: AudioActiveWord | null,
  layout: MushafLayout,
): WordLocation[] | undefined {
  const [resolvedWord, setResolvedWord] = useState<{
    key: string;
    layout: MushafLayout;
    surah: number;
    aya: number;
    position: number;
    id: number;
  } | null>(null);

  const activeSurah = activeAudioWord?.surah;
  const activeAya = activeAudioWord?.aya;
  const activePosition = activeAudioWord?.position;

  const wordKey =
    isAudioVisible &&
    activeSurah != null &&
    activeAya != null &&
    activePosition != null
      ? makeWordKey(layout, activeSurah, activeAya, activePosition)
      : null;

  const cachedId = wordKey ? wordIdCache.get(wordKey) : undefined;

  useEffect(() => {
    if (
      !isAudioVisible ||
      activeSurah == null ||
      activeAya == null ||
      activePosition == null ||
      !wordKey
    ) {
      setResolvedWord(null);
      return;
    }

    let active = true;

    const prefetchNext = () => {
      const nextPosition = activePosition + 1;
      const nextKey = makeWordKey(layout, activeSurah, activeAya, nextPosition);
      if (wordIdCache.has(nextKey)) return;
      void getWordIdForAyahPosition(
        activeSurah,
        activeAya,
        nextPosition,
        layout,
      )
        .then((nextId) => {
          if (nextId != null) {
            cacheWordId(nextKey, nextId);
          }
        })
        .catch(() => undefined);
    };

    const existingId = wordIdCache.get(wordKey);
    if (existingId != null) {
      setResolvedWord((prev) =>
        prev && prev.key === wordKey && prev.id === existingId
          ? prev
          : {
              key: wordKey,
              layout,
              surah: activeSurah,
              aya: activeAya,
              position: activePosition,
              id: existingId,
            },
      );
      prefetchNext();
      return;
    }

    void getWordIdForAyahPosition(
      activeSurah,
      activeAya,
      activePosition,
      layout,
    )
      .then((id) => {
        if (!active || id == null) return;
        cacheWordId(wordKey, id);
        setResolvedWord({
          key: wordKey,
          layout,
          surah: activeSurah,
          aya: activeAya,
          position: activePosition,
          id,
        });
        prefetchNext();
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [activeAya, activePosition, activeSurah, isAudioVisible, layout, wordKey]);

  return useMemo(
    () =>
      selectHighlightedWords({
        isAudioVisible,
        layout,
        activeSurah,
        activeAya,
        activePosition,
        wordKey,
        cachedId,
        resolvedWord,
      }),
    [
      activeAya,
      activePosition,
      activeSurah,
      cachedId,
      isAudioVisible,
      layout,
      resolvedWord,
      wordKey,
    ],
  );
}
