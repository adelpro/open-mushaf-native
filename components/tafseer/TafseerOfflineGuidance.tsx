import { useState } from 'react';

import { TafseerKey, TAFSEERS_LIST } from '@/constants/TafseerCdn';
import { useCacheIndex } from '@/hooks/useCacheIndex';
import { useTafseerDownload } from '@/hooks/useTafseerDownload';

import { OfflineChoices } from '../OfflineChoices';
export function TafseerOfflineGuidance({
  selectedTab,
}: {
  selectedTab: TafseerKey;
}) {
  const index = useCacheIndex();
  const { startTafseer, cancel, isBusy } = useTafseerDownload();
  const [dismissed, setDismissed] = useState(false);
  const [batch, setBatch] = useState(false);
  const [error, setError] = useState('');
  const download = async (all: boolean) => {
    setBatch(true);
    setError('');
    try {
      for (const key of all ? TAFSEERS_LIST : [selectedTab])
        await startTafseer(key);
    } catch (err) {
      if (!(err instanceof Error && err.name === 'AbortError'))
        setError('تعذر التنزيل. أعد المحاولة من صفحة التنزيلات.');
    } finally {
      setBatch(false);
    }
  };
  if (dismissed || (!batch && index.tafseers.includes(selectedTab)))
    return null;
  return (
    <OfflineChoices
      description="يمكنك قراءة التفسير عبر الإنترنت؛ يُحفظ التفسير المفتوح للقراءة دون اتصال."
      currentLabel="حفظ التفسير الحالي"
      allLabel="تنزيل جميع التفاسير"
      error={error}
      busy={batch || isBusy}
      onContinue={() => {
        setDismissed(true);
      }}
      onCurrent={() => {
        void download(false);
      }}
      onAll={() => {
        void download(true);
      }}
      onCancel={cancel}
    />
  );
}
