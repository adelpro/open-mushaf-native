import { useEffect, useRef, useState } from 'react';

import { TafseerKey } from '@/constants/TafseerCdn';
import { TafseerAya } from '@/types';
import { throwIfAborted } from '@/utils/downloads/coordinator';
import { ensureTafseer } from '@/utils/downloads/ensure';
import { parseTafseer } from '@/utils/downloads/validation';

async function loadTafseerData(
  key: TafseerKey,
  cache: Map<TafseerKey, TafseerAya[]>,
  signal: AbortSignal,
): Promise<TafseerAya[]> {
  const cached = cache.get(key);
  if (cached) return cached;
  const raw = await ensureTafseer(key, signal);
  throwIfAborted(signal);
  const data = parseTafseer(raw, key);
  cache.set(key, data);
  return data;
}

export function useTafseerData(selectedTab: TafseerKey) {
  const [loadedTab, setLoadedTab] = useState<TafseerKey | null>(null);
  const [attempt, setAttempt] = useState(0);
  const cacheRef = useRef(new Map<TafseerKey, TafseerAya[]>());
  const [cache, setCache] = useState(new Map<TafseerKey, TafseerAya[]>());
  const [tafseerData, setTafseerData] = useState<TafseerAya[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setTafseerData(null);
    setError(null);
    setLoading(true);
    const load = async () => {
      try {
        const data = await loadTafseerData(
          selectedTab,
          cacheRef.current,
          controller.signal,
        );
        if (!active) return;
        setCache(new Map(cacheRef.current));
        setTafseerData(data);
        setLoadedTab(selectedTab);
      } catch (err) {
        if (active)
          setError(err instanceof Error ? err.message : 'فشل تحميل التفسير');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedTab, attempt]);
  return {
    cache,
    tafseerData: loadedTab === selectedTab ? tafseerData : null,
    loading: loading || (!error && loadedTab !== selectedTab),
    error,
    retry: () => {
      setAttempt((value) => value + 1);
    },
  };
}
