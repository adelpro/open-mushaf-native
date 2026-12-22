import { useEffect, useState } from 'react';

import { useAtomValue } from 'jotai/react';

import QURAN_TEXT_GZ_ASSET from '@/assets/quran-metadata/shared/quran.json.gz';
import { ERROR_MESSAGES } from '@/constants/errorMessages';
import { getMushafEdition } from '@/constants/riwayas';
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
const familyMetadataPromises: Partial<
  Record<'hafs' | 'warsh', Promise<FamilyMetadata>>
> = {};
let cachedQuranData: QuranText[] | null = null;
let quranDataPromise: Promise<QuranText[]> | null = null;

function loadFamilyMetadata(family: 'hafs' | 'warsh'): Promise<FamilyMetadata> {
  const cached = metadataCacheByFamily[family];
  if (cached) return Promise.resolve(cached);

  const inFlight = familyMetadataPromises[family];
  if (inFlight) return inFlight;

  const promise = (
    family === 'hafs'
      ? Promise.all([
          import('@/assets/quran-metadata/mushaf-elmadina-hafs-assim/thumn.json'),
          import('@/assets/quran-metadata/mushaf-elmadina-hafs-assim/hizb.json'),
          import('@/assets/quran-metadata/mushaf-elmadina-hafs-assim/surah.json'),
          import('@/assets/quran-metadata/mushaf-elmadina-hafs-assim/aya.json'),
          import('@/assets/quran-metadata/mushaf-elmadina-hafs-assim/specs.json'),
          import('@/assets/quran-metadata/mushaf-elmadina-hafs-assim/chapter.json'),
        ])
      : Promise.all([
          import('@/assets/quran-metadata/mushaf-elmadina-warsh-azrak/thumn.json'),
          import('@/assets/quran-metadata/mushaf-elmadina-warsh-azrak/hizb.json'),
          import('@/assets/quran-metadata/mushaf-elmadina-warsh-azrak/surah.json'),
          import('@/assets/quran-metadata/mushaf-elmadina-warsh-azrak/aya.json'),
          import('@/assets/quran-metadata/mushaf-elmadina-warsh-azrak/specs.json'),
          import('@/assets/quran-metadata/mushaf-elmadina-warsh-azrak/chapter.json'),
        ])
  )
    .then(
      ([
        thumnModule,
        hizbModule,
        surahModule,
        ayaModule,
        specsModule,
        chapterModule,
      ]) => {
        const familyMeta: FamilyMetadata = {
          thumnData: thumnModule.default,
          hizbData: hizbModule.default,
          surahData: surahModule.default as Surah[],
          ayaData: ayaModule.default.coordinates as Page[],
          specsData: specsModule.default,
          chapterData: chapterModule.default,
        };
        metadataCacheByFamily[family] = familyMeta;
        return familyMeta;
      },
    )
    .catch((err) => {
      delete familyMetadataPromises[family];
      throw err;
    });

  familyMetadataPromises[family] = promise;
  return promise;
}

function loadQuranTextData(): Promise<QuranText[]> {
  if (cachedQuranData) return Promise.resolve(cachedQuranData);
  if (quranDataPromise) return quranDataPromise;

  const promise = loadCompressedJsonAsset<QuranText[]>(QURAN_TEXT_GZ_ASSET)
    .then((data) => {
      cachedQuranData = data;
      return data;
    })
    .catch((err) => {
      quranDataPromise = null;
      throw err;
    });

  quranDataPromise = promise;
  return promise;
}

/**
 * Hook to load and manage various Quranic metadata securely from local JSON assets.
 * Evaluates the active `mushafRiwaya` (Hafs/Warsh) atom and loads the respective data dynamically.
 * Pass `{ includeQuranText: true }` only on screens that need full verse text (search/navigation)
 * so the reader avoids decompressing and retaining `quran.json.gz` in memory on startup.
 *
 * @returns An object loaded with typed metadata payloads (`thumnData`, `hizbData`, `surahData`, etc.) alongside loading/error states.
 */
export function useQuranMetadata(options?: {
  includeQuranText?: boolean;
}): QuranMetadata {
  const includeQuranText = options?.includeQuranText ?? false;
  const mushafRiwayaValue = useAtomValue(mushafRiwaya);
  const family: 'hafs' | 'warsh' =
    getMushafEdition(mushafRiwayaValue).metadataFamily;

  const initialFamilyCache = metadataCacheByFamily[family];
  const initialReady = Boolean(
    initialFamilyCache && (!includeQuranText || cachedQuranData),
  );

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
    if (cachedFamily && (!includeQuranText || cachedQuranData)) {
      setThumnData(cachedFamily.thumnData);
      setHizbData(cachedFamily.hizbData);
      setSurahData(cachedFamily.surahData);
      setAyaData(cachedFamily.ayaData);
      setSpecsData(cachedFamily.specsData);
      setChapterData(cachedFamily.chapterData);
      if (cachedQuranData) {
        setQuranData(cachedQuranData);
      }
      setError(null);
      setIsLoading(false);
      return;
    }

    let active = true;

    const loadMetadata = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [familyMeta, loadedQuranData] = await Promise.all([
          loadFamilyMetadata(family),
          includeQuranText
            ? loadQuranTextData()
            : Promise.resolve(cachedQuranData),
        ]);

        if (!active) return;

        setThumnData(familyMeta.thumnData);
        setHizbData(familyMeta.hizbData);
        setSurahData(familyMeta.surahData);
        setAyaData(familyMeta.ayaData);
        setSpecsData(familyMeta.specsData);
        setChapterData(familyMeta.chapterData);
        if (loadedQuranData) {
          setQuranData(loadedQuranData);
        }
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
  }, [family, includeQuranText]);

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
