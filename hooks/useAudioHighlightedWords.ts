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

  const wordKey =
    isAudioVisible && activeAudioWord
      ? `${layout}:${activeAudioWord.surah}:${activeAudioWord.aya}:${activeAudioWord.position}`
      : null;

  useEffect(() => {
    if (!isAudioVisible || !activeAudioWord || !wordKey) {
      setResolvedWord(null);
      return;
    }

    let active = true;
    void getWordIdForAyahPosition(
      activeAudioWord.surah,
      activeAudioWord.aya,
      activeAudioWord.position,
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
  }, [activeAudioWord, isAudioVisible, layout, wordKey]);

  return useMemo(() => {
    if (!isAudioVisible || !activeAudioWord) return undefined;
    const matchedId =
      resolvedWord && resolvedWord.key === wordKey
        ? resolvedWord.id
        : undefined;
    return [
      {
        surah: activeAudioWord.surah,
        verse: activeAudioWord.aya,
        position: activeAudioWord.position,
        ...(matchedId != null ? { id: matchedId } : {}),
      },
    ];
  }, [activeAudioWord, isAudioVisible, resolvedWord, wordKey]);
}
