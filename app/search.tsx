import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet } from 'react-native';

import type { WordMap } from 'quran-search-engine';

import MORPHOLOGY_GZ_ASSET from '@/assets/search/quran-morphology.json.gz';
import WORD_MAP_GZ_ASSET from '@/assets/search/word-map.json.gz';
import {
  SearchAdvancedOptions,
  SearchColorLegend,
  SearchEmptyState,
  SearchInput,
  SearchResultItem,
  SearchSkeleton,
  Seo,
  TafseerPopup,
  ThemedText,
  ThemedView,
} from '@/components';
import {
  useColors,
  useDebounce,
  useQuranMetadata,
  useQuranSearch,
} from '@/hooks';
import { MorphologyAya, SearchOptions } from '@/types';
import { loadCompressedJsonAsset } from '@/utils/compressedJsonAsset';

let cachedMorphologyData: MorphologyAya[] | null = null;
let cachedWordMap: WordMap | null = null;
const EMPTY_WORD_MAP = new Map() as WordMap;
const EMPTY_MORPHOLOGY: MorphologyAya[] = [];

export default function Search() {
  const {
    quranData,
    isLoading: metadataLoading,
    error: metadataError,
  } = useQuranMetadata({ includeQuranText: true });
  const { tintColor, primaryColor, secondaryColor, dangerColor } = useColors();

  const [morphologyData, setMorphologyData] = useState<MorphologyAya[] | null>(
    () => cachedMorphologyData,
  );
  const [wordMap, setWordMap] = useState<WordMap | null>(() => cachedWordMap);
  const [assetsError, setAssetsError] = useState<string | null>(null);

  useEffect(() => {
    if (cachedMorphologyData && cachedWordMap) return;
    let active = true;

    (async () => {
      try {
        const [morph, rawWordMap] = await Promise.all([
          loadCompressedJsonAsset<MorphologyAya[]>(MORPHOLOGY_GZ_ASSET),
          loadCompressedJsonAsset<Record<string, unknown>>(WORD_MAP_GZ_ASSET),
        ]);
        const map = new Map(Object.entries(rawWordMap)) as WordMap;
        cachedMorphologyData = morph;
        cachedWordMap = map;
        if (!active) return;
        setMorphologyData(morph);
        setWordMap(map);
      } catch (err) {
        if (!active) return;
        setAssetsError(
          err instanceof Error ? err.message : 'فشل تحميل بيانات البحث',
        );
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const isLoading = metadataLoading || !morphologyData || !wordMap;
  const error = metadataError ?? assetsError;

  const PAGE_SIZE = 50;

  const [inputText, setInputText] = useState('');
  const [query, setQuery] = useState('');
  const [showOptions, setShowOptions] = useState(false);
  const [advancedOptions, setAdvancedOptions] = useState<SearchOptions>({
    lemma: false,
    root: false,
    fuzzy: false,
    semantic: false,
    isRegex: false,
  });
  const [selectedAya, setSelectedAya] = useState({ aya: 0, surah: 0 });
  const [page, setPage] = useState(1);
  const [results, setResults] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isOptionChanging, setIsOptionChanging] = useState(false);

  const listRef = useRef<FlatList>(null);

  const handleSearch = useDebounce((text: string) => {
    setIsTyping(false);
    setPage(1);
    setHasMore(false);
    setQuery(text);
  }, 300);

  const handleClear = () => {
    setInputText('');
    setQuery('');
    setIsTyping(false);
    setIsOptionChanging(false);
    setPage(1);
    setResults([]);
    setHasMore(false);
    setIsLoadingMore(false);
  };

  const handleSelectQuery = (term: string) => {
    setInputText(term);
    setQuery(term);
    setIsTyping(false);
    setIsOptionChanging(false);
    setPage(1);
    setHasMore(false);
  };

  const { pageResults, counts } = useQuranSearch({
    quranData,
    morphologyData: morphologyData ?? EMPTY_MORPHOLOGY,
    wordMap: wordMap ?? EMPTY_WORD_MAP,
    query,
    advancedOptions,
    fuseInstance: null,
    page,
    limit: PAGE_SIZE,
  });

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setHasMore(false);
      setIsLoadingMore(false);
      setIsOptionChanging(false);
      return;
    }

    if (!pageResults) return;

    setResults((prev) => {
      if (page === 1) return pageResults;
      const existingIds = new Set(prev.map((r) => r.gid));
      const newItems = pageResults.filter((r) => !existingIds.has(r.gid));
      return [...prev, ...newItems];
    });

    const more = pageResults.length === PAGE_SIZE;
    setHasMore(more);
    setIsLoadingMore(false);
    setIsOptionChanging(false);

    if (page === 1 && listRef.current) {
      listRef.current.scrollToOffset({ offset: 0, animated: false });
    }
  }, [pageResults, page, query]);

  const toggleOption = (option: keyof SearchOptions) => {
    if (query.trim()) {
      setIsOptionChanging(true);
      setPage(1);
    }

    requestAnimationFrame(() => {
      setAdvancedOptions((prev) => ({ ...prev, [option]: !prev[option] }));
    });
  };

  if (isLoading)
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator size="large" color={tintColor} />
      </ThemedView>
    );

  if (error)
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="defaultSemiBold">{error}</ThemedText>
      </ThemedView>
    );

  const selectedLabels: string[] = [];
  if (advancedOptions.lemma) selectedLabels.push(`صيغة: ${counts.lemma}`);
  if (advancedOptions.root) selectedLabels.push(`جذر: ${counts.root}`);
  if (advancedOptions.fuzzy) selectedLabels.push(`تقريبي: ${counts.fuzzy}`);
  if (advancedOptions.semantic)
    selectedLabels.push(`دلالي: ${(counts as any).semantic || 0}`);
  if (advancedOptions.isRegex) selectedLabels.push(`النمط (Regex)`);

  const counterText =
    query.trim() === ''
      ? ''
      : selectedLabels.length > 0
        ? `عدد النتائج: ${counts.total} (${selectedLabels.join('، ')})`
        : `عدد النتائج: ${counts.total} (نص)`;

  const isBusy = isTyping || isOptionChanging;
  const showNoResults =
    !isBusy &&
    !isLoading &&
    query.trim() !== '' &&
    pageResults !== undefined &&
    pageResults !== null &&
    results.length === 0 &&
    pageResults.length === 0;

  return (
    <ThemedView style={styles.container}>
      <SearchInput
        value={inputText}
        onChangeText={(text: string) => {
          setInputText(text);
          if (text.trim()) {
            setIsTyping(true);
          } else {
            setIsTyping(false);
          }
          handleSearch(text);
        }}
        onClear={handleClear}
        isTyping={isTyping}
        isSearching={isBusy}
        showOptions={showOptions}
        setShowOptions={setShowOptions}
        primaryColor={primaryColor}
        secondaryColor={secondaryColor}
      />

      {showOptions && (
        <SearchAdvancedOptions
          advancedOptions={advancedOptions}
          toggleOption={toggleOption}
        />
      )}

      {query ? (
        <ThemedText style={styles.resultCount}>{counterText}</ThemedText>
      ) : null}

      {(counts as any)?.range &&
      (counts as any).range > 0 &&
      results.length > 0 ? (
        <ThemedView
          style={{
            backgroundColor: '#e8f5e9',
            padding: 12,
            borderRadius: 8,
            marginBottom: 10,
            borderColor: '#4caf50',
            borderWidth: 1,
          }}
        >
          <ThemedText
            style={{
              textAlign: 'center',
              color: '#2e7d32',
              fontWeight: 'bold',
            }}
          >
            بحث بالنطاق: تم العثور على {(counts as any).range} آية.
            {'\n'}يمكنك الضغط على أي من النتائج أسفله للانتقال مباشرة للآية.
          </ThemedText>
        </ThemedView>
      ) : null}

      <SearchColorLegend />

      {isBusy && results.length === 0 ? (
        <FlatList
          data={[1, 2, 3, 4, 5, 6]}
          keyExtractor={(item) => item.toString()}
          renderItem={() => <SearchSkeleton />}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <FlatList
          ref={listRef}
          data={results}
          style={{ opacity: isBusy && results.length > 0 ? 0.5 : 1 }}
          keyExtractor={(item) => item.gid.toString()}
          renderItem={({ item }) => (
            <SearchResultItem
              item={item}
              onSelectAya={(selected: { aya: number; surah: number }) =>
                setSelectedAya(selected)
              }
              disabled={isBusy && results.length > 0}
            />
          )}
          onEndReached={() => {
            if (!hasMore || isLoadingMore) return;
            setIsLoadingMore(true);
            setPage((prev) => prev + 1);
          }}
          onEndReachedThreshold={0.5}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          ListFooterComponent={
            isLoadingMore ? (
              <ThemedView style={{ paddingVertical: 12 }}>
                <ActivityIndicator size="small" color={tintColor} />
              </ThemedView>
            ) : undefined
          }
          ListEmptyComponent={
            !query.trim() && !inputText.trim() ? (
              <SearchEmptyState
                type="initial"
                primaryColor={primaryColor}
                dangerColor={dangerColor}
                onSelectQuery={handleSelectQuery}
              />
            ) : showNoResults ? (
              <SearchEmptyState
                type="no-results"
                primaryColor={primaryColor}
                dangerColor={dangerColor}
                onSelectQuery={handleSelectQuery}
              />
            ) : undefined
          }
        />
      )}

      <TafseerPopup
        show={selectedAya.aya > 0}
        setShow={() => setSelectedAya({ aya: 0, surah: 0 })}
        aya={selectedAya.aya}
        surah={selectedAya.surah}
      />

      <Seo
        title="البحث - المصحف المفتوح"
        description="البحث في آيات القرآن الكريم"
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  resultCount: { textAlign: 'right', marginBottom: 6, fontSize: 14 },
  listContent: { flexGrow: 1 },
});
