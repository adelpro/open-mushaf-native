import surahInfoRaw from '@/assets/quran-metadata/shared/surah-info-ar.json';

export interface SurahInfoSection {
  id: string;
  title: string;
  content: string;
}

export interface SurahInfoEntry {
  number: number;
  name: string;
  revelationPlace: 'makkah' | 'madinah';
  revelationOrder: number;
  versesCount: number;
  pages: [number, number];
  bismillahPre: boolean;
  sections: SurahInfoSection[];
}

const ALL_SURAH_INFO = surahInfoRaw as SurahInfoEntry[];

const SURAH_INFO_BY_NUMBER = new Map<number, SurahInfoEntry>(
  ALL_SURAH_INFO.map((entry) => [entry.number, entry]),
);

export function getAllSurahInfo(): readonly SurahInfoEntry[] {
  return ALL_SURAH_INFO;
}

export function getSurahInfo(surahNumber: number): SurahInfoEntry | undefined {
  if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) {
    return undefined;
  }
  return SURAH_INFO_BY_NUMBER.get(surahNumber);
}
