import { useMemo } from 'react';

import {
  LRUCache,
  search,
  type SearchResponse,
  type WordMap,
} from 'quran-search-engine';

import { MorphologyAya, QuranText, SearchOptions } from '@/types';

export interface SearchCounts {
  simple: number;
  lemma: number;
  root: number;
  fuzzy: number;
  semantic: number;
  total: number;
}

export interface QuranSearchOutput {
  pageResults: QuranText[];
  counts: SearchCounts;
}

interface UseQuranSearchProps {
  quranData: QuranText[] | null;
  morphologyData: MorphologyAya[];
  wordMap: WordMap;
  semanticMap?: any;
  phoneticMap?: any;
  invertedIndex?: any;
  query: string;
  advancedOptions: SearchOptions;
  fuseInstance: any | null;
  page: number;
  limit: number;
}

// Global cache instance across re-renders
const searchCache = new LRUCache<string, any>(100);

export const EMPTY_SEARCH_COUNTS: SearchCounts = Object.freeze({
  simple: 0,
  lemma: 0,
  root: 0,
  fuzzy: 0,
  semantic: 0,
  total: 0,
});

export const EMPTY_SEARCH_RESULTS: QuranText[] = Object.freeze(
  [],
) as unknown as QuranText[];

export const EMPTY_SEARCH_OUTPUT: QuranSearchOutput = Object.freeze({
  pageResults: EMPTY_SEARCH_RESULTS,
  counts: EMPTY_SEARCH_COUNTS,
});

/**
 * Synchronous helper computing paginated Quran search results and match counts.
 * Returns a stable frozen empty output when metadata is missing or query is blank.
 */
export function computeQuranSearch({
  quranData,
  quranMap,
  morphologyMap,
  wordMap,
  semanticMap,
  phoneticMap,
  invertedIndex,
  query,
  advancedOptions,
  fuseInstance,
  page,
  limit,
}: {
  quranData: QuranText[] | null;
  quranMap: Map<number, QuranText>;
  morphologyMap: Map<number, MorphologyAya>;
  wordMap: WordMap;
  semanticMap?: any;
  phoneticMap?: any;
  invertedIndex?: any;
  query: string;
  advancedOptions: SearchOptions;
  fuseInstance: any | null;
  page: number;
  limit: number;
}): QuranSearchOutput {
  if (!quranData || quranData.length === 0) {
    return EMPTY_SEARCH_OUTPUT;
  }

  // Allow english characters, logic operators, and numbers for ranges/phonetics/semantics
  const processedQuery = (query ?? '').trim();

  if (!processedQuery) {
    return EMPTY_SEARCH_OUTPUT;
  }

  try {
    // New v0.3 API: search(query, context, options, pagination, fuseIndex, cache)
    const response: SearchResponse<QuranText> = search(
      processedQuery,
      {
        quranData: quranMap,
        morphologyMap,
        wordMap,
        semanticMap,
        phoneticMap,
        invertedIndex,
      },
      advancedOptions,
      {
        page,
        limit,
      },
      fuseInstance,
      searchCache,
    );

    return {
      pageResults: (response.results as QuranText[]) || EMPTY_SEARCH_RESULTS,
      counts: {
        simple: response.counts.simple || 0,
        lemma: response.counts.lemma || 0,
        root: response.counts.root || 0,
        fuzzy: response.counts.fuzzy || 0,
        semantic: (response.counts as any).semantic || 0,
        total: response.counts.total || 0,
      },
    };
  } catch (error) {
    console.error('Search error:', error);
    return EMPTY_SEARCH_OUTPUT;
  }
}

/**
 * Hook to interface with the core Quran search engine.
 * Processes queries, normalizes Arabic text, and fetches matches across the loaded metadata.
 */
export function useQuranSearch({
  quranData,
  morphologyData,
  wordMap,
  semanticMap,
  phoneticMap,
  invertedIndex,
  query,
  advancedOptions,
  fuseInstance,
  page,
  limit,
}: UseQuranSearchProps): QuranSearchOutput {
  // Convert morphology array to Map format for the package
  const morphologyMap = useMemo(() => {
    const map = new Map<number, MorphologyAya>();
    if (!morphologyData || morphologyData.length === 0) return map;
    for (const morph of morphologyData) {
      map.set(morph.gid, morph);
    }
    return map;
  }, [morphologyData]);

  // Convert quran array to Map format for the v0.3 package
  const quranMap = useMemo(() => {
    const map = new Map<number, QuranText>();
    if (!quranData || quranData.length === 0) return map;
    for (const verse of quranData) {
      map.set(verse.gid, verse);
    }
    return map;
  }, [quranData]);

  return useMemo(
    () =>
      computeQuranSearch({
        quranData,
        quranMap,
        morphologyMap,
        wordMap,
        semanticMap,
        phoneticMap,
        invertedIndex,
        query,
        advancedOptions,
        fuseInstance,
        page,
        limit,
      }),
    [
      quranData,
      quranMap,
      morphologyMap,
      wordMap,
      semanticMap,
      phoneticMap,
      invertedIndex,
      query,
      advancedOptions,
      fuseInstance,
      page,
      limit,
    ],
  );
}
