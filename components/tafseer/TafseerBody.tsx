import { ActivityIndicator } from 'react-native';

import { TafseerKey } from '@/constants/TafseerCdn';
import { useColors, useTafseerContent } from '@/hooks';
import { TafseerAya } from '@/types';

import { InlineRetry } from '../InlineRetry';
import { TafseerHtml } from './TafseerHtml';
type BodyProps = {
  selectedTab: TafseerKey;
  surah: number;
  aya: number;
  retry: () => void;
  loading: boolean;
  error: string | null;
  tafseerData: TafseerAya[] | null;
};

export function TafseerBody({
  retry,
  surah,
  aya,
  loading,
  error,
  tafseerData,
}: BodyProps) {
  const { tintColor } = useColors();
  const html = useTafseerContent({ tafseerData, surah, aya });
  if (loading) return <ActivityIndicator size="large" color={tintColor} />;
  if (error) return <InlineRetry retry={retry} error={error} />;
  if (!tafseerData) return <ActivityIndicator size="large" color={tintColor} />;
  return <TafseerHtml html={html} />;
}
