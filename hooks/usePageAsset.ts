import { useEffect, useState } from 'react';

import { useAtomValue } from 'jotai/react';

import { ERROR_MESSAGES } from '@/constants/errorMessages';
import { mushafRiwaya } from '@/jotai/atoms';
import { releaseMushafPageUri } from '@/utils/downloads';
import { ensureMushafPage } from '@/utils/downloads/ensure';
import { getPageSource } from '@/utils/pages';

export interface PageAsset {
  localUri: string;
}

/**
 * Resolve the active riwaya page from the downloaded PNG cache, falling back
 * to the remote PNG CDN when the page is not cached yet.
 */
export const usePageAsset = (page: number) => {
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [asset, setAsset] = useState<PageAsset | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const mushafRiwayaValue = useAtomValue(mushafRiwaya);

  useEffect(() => {
    let isActive = true;
    const controller = new AbortController();

    setIsLoading(true);
    setError(null);
    setAsset(null);

    let cachedUri: string | undefined;

    const loadAsset = async () => {
      try {
        const pageSource = getPageSource(mushafRiwayaValue, page);
        if (!pageSource) {
          throw new Error(ERROR_MESSAGES.IMAGE_NOT_FOUND);
        }

        // Prefer an explicitly downloaded page. The CDN remains the normal
        // online fallback when this page has not been cached.
        cachedUri = await getReadableCacheUri(
          mushafRiwayaValue,
          page,
          controller.signal,
        );
        if (!isActive && cachedUri) {
          releaseMushafPageUri(cachedUri);
          cachedUri = undefined;
        }

        if (isActive) {
          setAsset({ localUri: cachedUri ?? pageSource.source });
        }
      } catch (err) {
        if (isActive) {
          setError(getAssetError(err));
          setAsset(null);
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    void loadAsset();

    return () => {
      isActive = false;
      controller.abort();
      if (cachedUri) releaseMushafPageUri(cachedUri);
    };
  }, [mushafRiwayaValue, page, attempt]);

  return {
    asset,
    isLoading,
    error,
    retry: () => setAttempt((value) => value + 1),
  };
};

function getAssetError(error: unknown) {
  return error instanceof Error
    ? error.message
    : ERROR_MESSAGES.IMAGE_NOT_FOUND;
}

async function getReadableCacheUri(
  riwaya: Parameters<typeof ensureMushafPage>[0],
  page: number,
  signal: AbortSignal,
) {
  try {
    return await ensureMushafPage(riwaya, page, signal);
  } catch (error) {
    if (error instanceof Error && error.name === 'CachePersistenceError')
      return undefined;
    throw error;
  }
}
