import { useState } from 'react';

import { useAtomValue } from 'jotai';

import { RIWAYAT_LIST } from '@/constants/riwayas';
import { useCacheIndex } from '@/hooks/useCacheIndex';
import { useMushafDownload } from '@/hooks/useMushafDownload';
import { mushafRiwaya } from '@/jotai/atoms';
import { riwayaTotalPages } from '@/utils/downloads';

import { OfflineChoices } from './OfflineChoices';
export function OfflineGuidance() {
  const index = useCacheIndex();
  const riwaya = useAtomValue(mushafRiwaya);
  const { startRiwaya, isBusy, cancel } = useMushafDownload();
  const [dismissed, setDismissed] = useState(false);
  const [error, setError] = useState('');
  const [batch, setBatch] = useState(false);
  if (
    dismissed ||
    (!error &&
      !batch &&
      (!index.ready ||
        RIWAYAT_LIST.some(
          (key) => (index.pages[key]?.length ?? 0) === riwayaTotalPages(key),
        )))
  )
    return null;
  const download = async (all: boolean) => {
    setError('');
    setBatch(true);
    try {
      for (const item of all ? RIWAYAT_LIST : [riwaya]) await startRiwaya(item);
    } catch (err) {
      if (!(err instanceof Error && err.name === 'AbortError'))
        setError('تعذر التنزيل. يمكنك متابعة القراءة عبر الإنترنت.');
    } finally {
      setBatch(false);
    }
  };
  return (
    <OfflineChoices
      description="يمكنك القراءة عبر الإنترنت وحفظ الصفحات أثناء قراءتها، أو التنزيل للقراءة دون اتصال."
      currentLabel="تنزيل الرواية الحالية (حوالي 70 ميجابايت)"
      allLabel="تنزيل جميع الروايات"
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
