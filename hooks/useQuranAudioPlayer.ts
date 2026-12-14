import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';

import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';
import { useAtom, useAtomValue, useSetAtom } from 'jotai/react';

import { useQuranMetadata } from '@/hooks/useQuranMetadata';
import {
  audioActiveAyah,
  audioActiveWord,
  audioAutoPageTurn,
  audioContinueNextSurah,
  audioPlaybackRate,
  AudioPlaybackRate,
  audioRepeatMode,
  AudioRepeatMode,
  audioTargetAyah,
  mushafRiwaya,
  selectedRecitationCode,
} from '@/jotai/atoms';
import {
  cacheSurahAudio,
  getCachedAudioUri,
} from '@/utils/downloads/audioCache';
import {
  ActiveAyahMatch,
  ActiveWordMatch,
  FALLBACK_HAFS_RECITATIONS,
  FALLBACK_WARSH_RECITATIONS,
  fetchMp3QuranV4Recitations,
  fetchMp3QuranV4SurahTrack,
  findActiveAyahAtPosition,
  findActiveWordAtPosition,
  findStartMsForTarget,
  Mp3QuranV4Recitation,
  Mp3QuranV4SurahTrack,
  RiwayaFamily,
} from '@/utils/mp3quranV4Audio';

const PLAYBACK_RATES: AudioPlaybackRate[] = [1, 1.25, 1.5];
const REPEAT_MODES: AudioRepeatMode[] = ['off', 'ayah', 'page'];

/**
 * Synchronized Quran audio player powered by MP3Quran v4 word & ayah timings.
 * Supports starting at the current page's first word, per-word highlighting,
 * ayah/surah repeat, auto-continuing across surahs, and background caching.
 */
export function useQuranAudioPlayer(
  defaultSurah = 1,
  defaultAya = 1,
  defaultWordPosition = 1,
  pageAyahKeys?: ReadonlySet<string>,
) {
  const mushafRiwayaValue = useAtomValue(mushafRiwaya);
  const riwayaFamily: RiwayaFamily =
    mushafRiwayaValue === 'warsh' || mushafRiwayaValue === 'warsh-madani'
      ? 'warsh'
      : 'hafs';

  const { surahData } = useQuranMetadata();
  const [recitationCodes, setRecitationCodes] = useAtom(selectedRecitationCode);
  const [playbackRate, setPlaybackRate] = useAtom(audioPlaybackRate);
  const [repeatMode, setRepeatMode] = useAtom(audioRepeatMode);
  const [autoPageTurn, setAutoPageTurn] = useAtom(audioAutoPageTurn);
  const [continueNextSurah, setContinueNextSurah] = useAtom(
    audioContinueNextSurah,
  );
  const [targetAyah, setTargetAyah] = useAtom(audioTargetAyah);
  const setAudioActiveAyah = useSetAtom(audioActiveAyah);
  const setAudioActiveWord = useSetAtom(audioActiveWord);

  const fallbackList = useMemo(
    () =>
      riwayaFamily === 'warsh'
        ? FALLBACK_WARSH_RECITATIONS
        : FALLBACK_HAFS_RECITATIONS,
    [riwayaFamily],
  );
  const [recitations, setRecitations] =
    useState<Mp3QuranV4Recitation[]>(fallbackList);
  const [currentTrack, setCurrentTrack] = useState<Mp3QuranV4SurahTrack | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const player = useAudioPlayer(null, { updateInterval: 80 });
  const status = useAudioPlayerStatus(player);

  const loadedTrackKeyRef = useRef<string | null>(null);
  const loadedFamilyRef = useRef<RiwayaFamily>(riwayaFamily);
  const pendingSeekMsRef = useRef<number | null>(null);
  const audioModeConfiguredRef = useRef(false);
  const loopCooldownRef = useRef(false);
  const finishedHandledRef = useRef(false);

  // Configure background playback on native platforms.
  useEffect(() => {
    if (Platform.OS === 'web' || audioModeConfiguredRef.current) return;
    audioModeConfiguredRef.current = true;
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    }).catch(() => {
      audioModeConfiguredRef.current = false;
    });
  }, []);

  // Load recitations matching the active riwaya family (Hafs or Warsh).
  useEffect(() => {
    let active = true;
    setRecitations(fallbackList);
    fetchMp3QuranV4Recitations(riwayaFamily).then((list) => {
      if (active && list.length > 0) setRecitations(list);
    });
    return () => {
      active = false;
    };
  }, [fallbackList, riwayaFamily]);

  const selectedCode = recitationCodes[riwayaFamily];
  const selectedRecitation = useMemo(
    () =>
      recitations.find((r) => r.code === selectedCode) ??
      recitations[0] ??
      fallbackList[0],
    [fallbackList, recitations, selectedCode],
  );

  // Reset active playback if user switches between Hafs and Warsh mushaf.
  useEffect(() => {
    if (loadedFamilyRef.current === riwayaFamily) return;
    loadedFamilyRef.current = riwayaFamily;
    loadedTrackKeyRef.current = null;
    pendingSeekMsRef.current = null;
    setCurrentTrack(null);
    setAudioActiveAyah(null);
    setAudioActiveWord(null);
    try {
      player.pause();
    } catch {
      // Ignore if player wasn't loaded.
    }
  }, [player, riwayaFamily, setAudioActiveAyah, setAudioActiveWord]);

  const positionMs = (status.currentTime ?? 0) * 1000;

  const activeAyah: ActiveAyahMatch | null = useMemo(() => {
    if (!currentTrack?.ayahTimings.length) return null;
    return findActiveAyahAtPosition(
      currentTrack.ayahTimings,
      positionMs,
      currentTrack.surahNumber,
    );
  }, [currentTrack, positionMs]);

  const activeWord: ActiveWordMatch | null = useMemo(() => {
    if (!currentTrack || !activeAyah || !currentTrack.wordsByAyah.size) {
      return null;
    }
    return findActiveWordAtPosition(
      currentTrack.wordsByAyah,
      currentTrack.surahNumber,
      activeAyah.aya,
      positionMs,
      riwayaFamily === 'hafs',
    );
  }, [activeAyah, currentTrack, positionMs, riwayaFamily]);

  useEffect(() => {
    if (activeAyah && (status.playing || currentTrack)) {
      setAudioActiveAyah({ surah: activeAyah.surah, aya: activeAyah.aya });
    } else if (!currentTrack) {
      setAudioActiveAyah(null);
    }
  }, [activeAyah, currentTrack, setAudioActiveAyah, status.playing]);

  useEffect(() => {
    if (activeWord && (status.playing || currentTrack)) {
      setAudioActiveWord({
        surah: activeWord.surah,
        aya: activeWord.aya,
        position: activeWord.position,
      });
    } else if (!currentTrack) {
      setAudioActiveWord(null);
    }
  }, [activeWord, currentTrack, setAudioActiveWord, status.playing]);

  const applyLockScreen = useCallback(
    (track: Mp3QuranV4SurahTrack, reciter: Mp3QuranV4Recitation) => {
      if (Platform.OS === 'web') return;
      try {
        player.setActiveForLockScreen(true, {
          title: `سورة ${track.surahName}`,
          artist: reciter.reciterName,
          albumTitle: 'المصحف المفتوح - مبين',
        });
      } catch {
        // Ignore lock-screen metadata setup errors on unsupported runtimes.
      }
    },
    [player],
  );

  const resolveSurahName = useCallback(
    (surahNumber: number): string => {
      const entry = surahData.find((s) => s.number === surahNumber);
      return entry?.name ?? `سورة ${surahNumber}`;
    },
    [surahData],
  );

  const playSurahAyah = useCallback(
    async (
      surahNumber: number,
      ayaNumber = 1,
      wordPosition = 1,
      overrideRecitation?: Mp3QuranV4Recitation,
    ) => {
      const reciter = overrideRecitation ?? selectedRecitation;
      const trackKey = `${reciter.code}:${surahNumber}`;
      setError(null);
      setLoading(true);
      finishedHandledRef.current = false;

      try {
        const track = await fetchMp3QuranV4SurahTrack(
          reciter,
          surahNumber,
          resolveSurahName(surahNumber),
        );
        setCurrentTrack(track);

        const seekMs = findStartMsForTarget(
          track,
          reciter.riwayaFamily,
          ayaNumber,
          wordPosition,
        );

        if (loadedTrackKeyRef.current !== trackKey) {
          loadedTrackKeyRef.current = trackKey;
          pendingSeekMsRef.current = seekMs;
          const cachedUri = await getCachedAudioUri(reciter.code, surahNumber);
          const sourceUri = cachedUri ?? track.audioUrl;
          player.replace({ uri: sourceUri });
          player.setPlaybackRate(playbackRate);
          player.play();
          applyLockScreen(track, reciter);

          if (!cachedUri) {
            void cacheSurahAudio(reciter.code, surahNumber, track.audioUrl);
          }
        } else {
          await player.seekTo(seekMs / 1000);
          player.setPlaybackRate(playbackRate);
          player.play();
        }
      } catch (err) {
        loadedTrackKeyRef.current = null;
        setError(
          err instanceof Error ? err.message : 'تعذر تشغيل التلاوة حاليًا',
        );
      } finally {
        setLoading(false);
      }
    },
    [
      applyLockScreen,
      playbackRate,
      player,
      resolveSurahName,
      selectedRecitation,
    ],
  );

  // Seek once track metadata reports loaded after `replace()`.
  useEffect(() => {
    if (status.isLoaded && pendingSeekMsRef.current !== null) {
      const seekSec = pendingSeekMsRef.current / 1000;
      pendingSeekMsRef.current = null;
      void player.seekTo(seekSec);
    }
  }, [player, status.isLoaded]);

  // Trigger playback whenever external callers (e.g. Tafseer popup) pick an ayah/word.
  useEffect(() => {
    if (!targetAyah) return;
    void playSurahAyah(
      targetAyah.surah,
      targetAyah.aya,
      targetAyah.wordPosition ?? 1,
    );
  }, [playSurahAyah, targetAyah]);

  // Sync playback rate changes immediately.
  useEffect(() => {
    try {
      player.setPlaybackRate(playbackRate);
    } catch {
      // Ignore before source is loaded.
    }
  }, [playbackRate, player]);

  // Ayah repeat loop.
  useEffect(() => {
    if (!status.playing || !currentTrack?.ayahTimings.length) return;
    if (repeatMode === 'ayah' && activeAyah) {
      if (
        positionMs >= activeAyah.timing.endMs - 140 &&
        !loopCooldownRef.current
      ) {
        loopCooldownRef.current = true;
        void player.seekTo(activeAyah.timing.startMs / 1000).finally(() => {
          setTimeout(() => {
            loopCooldownRef.current = false;
          }, 300);
        });
      }
    }
  }, [
    activeAyah,
    currentTrack,
    player,
    positionMs,
    repeatMode,
    status.playing,
  ]);

  // End-of-surah: repeat surah OR automatically continue to next surah.
  useEffect(() => {
    if (!status.didJustFinish) {
      finishedHandledRef.current = false;
      return;
    }
    if (finishedHandledRef.current) return;
    finishedHandledRef.current = true;

    if (repeatMode === 'page') {
      void player.seekTo(0).then(() => {
        finishedHandledRef.current = false;
        player.play();
      });
    } else if (
      continueNextSurah &&
      currentTrack &&
      currentTrack.surahNumber < 114
    ) {
      void playSurahAyah(currentTrack.surahNumber + 1, 1, 1);
    }
  }, [
    continueNextSurah,
    currentTrack,
    playSurahAyah,
    player,
    repeatMode,
    status.didJustFinish,
  ]);

  const togglePlayPause = useCallback(() => {
    if (status.playing) {
      player.pause();
      return;
    }

    const activeIsOnCurrentPage =
      !pageAyahKeys ||
      pageAyahKeys.size === 0 ||
      (activeAyah != null &&
        pageAyahKeys.has(`${activeAyah.surah}:${activeAyah.aya}`));

    if (
      !currentTrack ||
      loadedTrackKeyRef.current === null ||
      !activeIsOnCurrentPage
    ) {
      void playSurahAyah(defaultSurah, defaultAya, defaultWordPosition);
      return;
    }

    player.play();
  }, [
    activeAyah,
    currentTrack,
    defaultAya,
    defaultSurah,
    defaultWordPosition,
    pageAyahKeys,
    playSurahAyah,
    player,
    status.playing,
  ]);

  const nextAyah = useCallback(() => {
    if (!currentTrack?.ayahTimings.length) {
      void playSurahAyah(defaultSurah, defaultAya, defaultWordPosition);
      return;
    }
    if (!activeAyah) return;
    if (activeAyah.index < currentTrack.ayahTimings.length - 1) {
      const nextTiming = currentTrack.ayahTimings[activeAyah.index + 1];
      if (nextTiming) {
        void player.seekTo(nextTiming.startMs / 1000);
      }
      return;
    }
    if (continueNextSurah && currentTrack.surahNumber < 114) {
      void playSurahAyah(currentTrack.surahNumber + 1, 1, 1);
    }
  }, [
    activeAyah,
    continueNextSurah,
    currentTrack,
    defaultAya,
    defaultSurah,
    defaultWordPosition,
    playSurahAyah,
    player,
  ]);

  const prevAyah = useCallback(() => {
    if (!currentTrack?.ayahTimings.length) {
      void playSurahAyah(defaultSurah, defaultAya, defaultWordPosition);
      return;
    }
    if (!activeAyah) return;
    if (activeAyah.index > 0) {
      const prevTiming = currentTrack.ayahTimings[activeAyah.index - 1];
      if (prevTiming) {
        void player.seekTo(prevTiming.startMs / 1000);
      }
      return;
    }
    if (continueNextSurah && currentTrack.surahNumber > 1) {
      void playSurahAyah(currentTrack.surahNumber - 1, 1, 1);
    }
  }, [
    activeAyah,
    continueNextSurah,
    currentTrack,
    defaultAya,
    defaultSurah,
    defaultWordPosition,
    playSurahAyah,
    player,
  ]);

  const cyclePlaybackRate = useCallback(() => {
    const idx = PLAYBACK_RATES.indexOf(playbackRate);
    const next = PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length];
    setPlaybackRate(next);
  }, [playbackRate, setPlaybackRate]);

  const cycleRepeatMode = useCallback(() => {
    const idx = REPEAT_MODES.indexOf(repeatMode);
    const next = REPEAT_MODES[(idx + 1) % REPEAT_MODES.length];
    setRepeatMode(next);
  }, [repeatMode, setRepeatMode]);

  const toggleAutoPageTurn = useCallback(() => {
    setAutoPageTurn((prev) => !prev);
  }, [setAutoPageTurn]);

  const toggleContinueNextSurah = useCallback(() => {
    setContinueNextSurah((prev) => !prev);
  }, [setContinueNextSurah]);

  const selectRecitation = useCallback(
    (nextCode: string) => {
      setRecitationCodes((prev) => ({
        ...prev,
        [riwayaFamily]: nextCode,
      }));
      loadedTrackKeyRef.current = null;
      const nextReciter = recitations.find((r) => r.code === nextCode);
      if (currentTrack && nextReciter) {
        void playSurahAyah(
          currentTrack.surahNumber,
          activeAyah?.aya ?? 1,
          activeWord?.position ?? 1,
          nextReciter,
        );
      }
    },
    [
      activeAyah?.aya,
      activeWord?.position,
      currentTrack,
      playSurahAyah,
      recitations,
      riwayaFamily,
      setRecitationCodes,
    ],
  );

  const stop = useCallback(() => {
    loadedTrackKeyRef.current = null;
    pendingSeekMsRef.current = null;
    finishedHandledRef.current = false;
    setCurrentTrack(null);
    setAudioActiveAyah(null);
    setAudioActiveWord(null);
    setTargetAyah(null);
    try {
      player.pause();
      if (Platform.OS !== 'web') {
        player.clearLockScreenControls();
      }
    } catch {
      // Ignore cleanup errors.
    }
  }, [player, setAudioActiveAyah, setAudioActiveWord, setTargetAyah]);

  return {
    riwayaFamily,
    recitations,
    selectedRecitation,
    currentTrack,
    activeAyah,
    activeWord,
    status,
    playbackRate,
    repeatMode,
    autoPageTurn,
    continueNextSurah,
    loading,
    error,
    togglePlayPause,
    playSurahAyah,
    nextAyah,
    prevAyah,
    cyclePlaybackRate,
    cycleRepeatMode,
    toggleAutoPageTurn,
    toggleContinueNextSurah,
    selectRecitation,
    stop,
  };
}
