import { useEffect, useState } from 'react';

import { useAtomValue } from 'jotai/react';

import QURAN_TEXT_GZ_ASSET from '@/assets/quran-metadata/shared/quran.json.gz';
import { ERROR_MESSAGES } from '@/constants/errorMessages';
import { mushafRiwaya } from '@/jotai/atoms';
import { Chapter, Hizb, Page, QuranText, Specs, Surah, Thumn } from '@/types';
import { loadCompressedJsonAsset } from '@/utils/compressedJsonAsset';

type QuranMetadata = {
  thumnData: Thumn[];
  hizbData: Hizb[];
  surahData: Surah[];
  ayaData: Page[];
  specsData: Specs;
  chapterData: Chapter[];
  quranData: QuranText[];
  isLoading: boolean;
  error: string | null;
};

type FamilyMetadata = {
  thumnData: Thumn[];
  hizbData: Hizb[];
  surahData: Surah[];
  ayaData: Page[];
  specsData: Specs;
  chapterData: Chapter[];
};

const metadataCacheByFamily: Partial<Record<'hafs' | 'warsh', FamilyMetadata>> =
  {};
let cachedQuranData: QuranText[] | null = null;

/**
 * Hook to load and manage various Quranic metadata securely from local JSON assets.
 * Evaluates the active `mushafRiwaya` (Hafs/Warsh) atom and loads the respective data dynamically.
 *
 * @returns An object loaded with typed metadata payloads (`thumnData`, `hizbData`, `surahData`, etc.) alongside loading/error states.
 */
export function useQuranMetadata(): QuranMetadata {
  const mushafRiwayaValue = useAtomValue(mushafRiwaya);
  const family: 'hafs' | 'warsh' =
    mushafRiwayaValue === 'warsh' || mushafRiwayaValue === 'warsh-madani'
      ? 'warsh'
      : 'hafs';

  const initialFamilyCache = metadataCacheByFamily[family];
  const initialReady = Boolean(initialFamilyCache && cachedQuranData);

  const [thumnData, setThumnData] = useState<Thumn[]>(
    () => initialFamilyCache?.thumnData ?? [],
  );
  const [hizbData, setHizbData] = useState<Hizb[]>(
    () => initialFamilyCache?.hizbData ?? [],
  );
  const [surahData, setSurahData] = useState<Surah[]>(
    () => initialFamilyCache?.surahData ?? [],
  );
  const [ayaData, setAyaData] = useState<Page[]>(
    () => initialFamilyCache?.ayaData ?? [],
  );
  const [specsData, setSpecsData] = useState<Specs>(
    () => initialFamilyCache?.specsData ?? ({} as Specs),
  );
  const [chapterData, setChapterData] = useState<Chapter[]>(
    () => initialFamilyCache?.chapterData ?? [],
  );
  const [quranData, setQuranData] = useState<QuranText[]>(
    () => cachedQuranData ?? [],
  );
  const [isLoading, setIsLoading] = useState(!initialReady);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cachedFamily = metadataCacheByFamily[family];
    if (cachedFamily && cachedQuranData) {
      setThumnData(cachedFamily.thumnData);
      setHizbData(cachedFamily.hizbData);
      setSurahData(cachedFamily.surahData);
      setAyaData(cachedFamily.ayaData);
      setSpecsData(cachedFamily.specsData);
      setChapterData(cachedFamily.chapterData);
      setQuranData(cachedQuranData);
      setError(null);
      setIsLoading(false);
      return;
    }

    let active = true;

    const loadMetadata = async () => {
      try {
        setIsLoading(true);
        setError(null);

        let familyMeta = metadataCacheByFamily[family];
        if (!familyMeta) {
          if (family === 'hafs') {
            const [
              thumnModule,
              hizbModule,
              surahModule,
              ayaModule,
              specsModule,
              chapterModule,
            ] = await Promise.all([
              import('@/assets/quran-metadata/mushaf-elmadina-hafs-assim/thumn.json'),
              import('@/assets/quran-metadata/mushaf-elmadina-hafs-assim/hizb.json'),
              import('@/assets/quran-metadata/mushaf-elmadina-hafs-assim/surah.json'),
              import('@/assets/quran-metadata/mushaf-elmadina-hafs-assim/aya.json'),
              import('@/assets/quran-metadata/mushaf-elmadina-hafs-assim/specs.json'),
              import('@/assets/quran-metadata/mushaf-elmadina-hafs-assim/chapter.json'),
            ]);
            familyMeta = {
              thumnData: thumnModule.default,
              hizbData: hizbModule.default,
              surahData: surahModule.default as Surah[],
              ayaData: ayaModule.default.coordinates as Page[],
              specsData: specsModule.default,
              chapterData: chapterModule.default,
            };
          } else {
            const [
              thumnModule,
              hizbModule,
              surahModule,
              ayaModule,
              specsModule,
              chapterModule,
            ] = await Promise.all([
              import('@/assets/quran-metadata/mushaf-elmadina-warsh-azrak/thumn.json'),
              import('@/assets/quran-metadata/mushaf-elmadina-warsh-azrak/hizb.json'),
              import('@/assets/quran-metadata/mushaf-elmadina-warsh-azrak/surah.json'),
              import('@/assets/quran-metadata/mushaf-elmadina-warsh-azrak/aya.json'),
              import('@/assets/quran-metadata/mushaf-elmadina-warsh-azrak/specs.json'),
              import('@/assets/quran-metadata/mushaf-elmadina-warsh-azrak/chapter.json'),
            ]);
            familyMeta = {
              thumnData: thumnModule.default,
              hizbData: hizbModule.default,
              surahData: surahModule.default as Surah[],
              ayaData: ayaModule.default.coordinates as Page[],
              specsData: specsModule.default,
              chapterData: chapterModule.default,
            };
          }
          metadataCacheByFamily[family] = familyMeta;
        }

        if (!cachedQuranData) {
          cachedQuranData =
            await loadCompressedJsonAsset<QuranText[]>(QURAN_TEXT_GZ_ASSET);
        }

        if (!active) return;

        setThumnData(familyMeta.thumnData);
        setHizbData(familyMeta.hizbData);
        setSurahData(familyMeta.surahData);
        setAyaData(familyMeta.ayaData);
        setSpecsData(familyMeta.specsData);
        setChapterData(familyMeta.chapterData);
        setQuranData(cachedQuranData);
      } catch (err) {
        if (!active) return;
        console.error(err);
        setError(ERROR_MESSAGES.METADATA_LOAD_FAILED);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadMetadata();

    return () => {
      active = false;
    };
  }, [family]);

  return {
    thumnData,
    hizbData,
    surahData,
    ayaData,
    specsData,
    chapterData,
    quranData,
    isLoading,
    error,
  };
}
