import { useEffect, useMemo, useState } from 'react';

import {
  getWordIdForAyahPosition,
  type MushafLayout,
  type WordLocation,
} from 'open-quran-view/view/rn';

import type { AudioActiveWord } from '@/jotai/atoms';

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
      ? `${layout}:${activeSurah}:${activeAya}:${activePosition}`
      : null;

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
    void getWordIdForAyahPosition(
      activeSurah,
      activeAya,
      activePosition,
      layout,
    )
      .then((id) => {
        if (!active || id == null) return;
        setResolvedWord({ key: wordKey, id });
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [activeAya, activePosition, activeSurah, isAudioVisible, layout, wordKey]);

  return useMemo(() => {
    if (
      !isAudioVisible ||
      activeSurah == null ||
      activeAya == null ||
      activePosition == null
    ) {
      return undefined;
    }
    const matchedId =
      resolvedWord && resolvedWord.key === wordKey
        ? resolvedWord.id
        : undefined;
    return [
      {
        surah: activeSurah,
        verse: activeAya,
        position: activePosition,
        ...(matchedId != null ? { id: matchedId } : {}),
      },
    ];
  }, [
    activeAya,
    activePosition,
    activeSurah,
    isAudioVisible,
    resolvedWord,
    wordKey,
  ]);
}
