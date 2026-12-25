import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';

import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';
import { useAtom, useAtomValue, useSetAtom } from 'jotai/react';

import { getAudioRiwayaFamily } from '@/constants/riwayas';
import { useQuranMetadata } from '@/hooks/useQuranMetadata';
import {
  audioActiveAyah,
  audioActiveWord,
  audioAutoPageTurn,
  audioAyahHighlightEnabled,
  audioContinueNextSurah,
  audioPlaybackRate,
  AudioPlaybackRate,
  audioRepeatMode,
  AudioRepeatMode,
  audioStreamQuality,
  audioTargetAyah,
  mushafRiwaya,
  selectedRecitationCode,
} from '@/jotai/atoms';
import { isVerseInPageBounds, PageVerseBounds } from '@/utils/audioPageSync';
import {
  type AudioStreamQuality,
  getNextStreamQuality,
} from '@/utils/audioQuality';
import {
  cacheSurahAudio,
  getCachedAudioUri,
} from '@/utils/downloads/audioCache';
import {
  ActiveAyahMatch,
  ActiveWordMatch,
  buildSurahAudioQualityUrl,
  fetchMp3QuranV4Recitations,
  fetchMp3QuranV4SurahTrack,
  findActiveAyahAtPosition,
  findActiveWordAtPosition,
  findStartMsForTarget,
  getFallbackRecitationsForFamily,
  Mp3QuranV4Recitation,
  Mp3QuranV4SurahTrack,
  resolveSurahAudioFileUrl,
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
  pageBounds?: PageVerseBounds | null,
) {
  const mushafRiwayaValue = useAtomValue(mushafRiwaya);
  const riwayaFamily: RiwayaFamily = getAudioRiwayaFamily(mushafRiwayaValue);

  const { surahData } = useQuranMetadata();
  const [recitationCodes, setRecitationCodes] = useAtom(selectedRecitationCode);
  const [playbackRate, setPlaybackRate] = useAtom(audioPlaybackRate);
  const [streamQuality, setStreamQuality] = useAtom(audioStreamQuality);
  const [repeatMode, setRepeatMode] = useAtom(audioRepeatMode);
  const [autoPageTurn, setAutoPageTurn] = useAtom(audioAutoPageTurn);
  const [continueNextSurah, setContinueNextSurah] = useAtom(
    audioContinueNextSurah,
  );
  const [ayahHighlightEnabled, setAyahHighlightEnabled] = useAtom(
    audioAyahHighlightEnabled,
  );
  const [targetAyah, setTargetAyah] = useAtom(audioTargetAyah);
  const setAudioActiveAyah = useSetAtom(audioActiveAyah);
  const setAudioActiveWord = useSetAtom(audioActiveWord);

  const fallbackList = useMemo(
    () => getFallbackRecitationsForFamily(riwayaFamily),
    [riwayaFamily],
  );
  const [recitations, setRecitations] =
    useState<Mp3QuranV4Recitation[]>(fallbackList);
  const [currentTrack, setCurrentTrack] = useState<Mp3QuranV4SurahTrack | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [isPendingPlay, setIsPendingPlay] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingSeekMs, setPendingSeekMs] = useState<number | null>(null);

  const player = useAudioPlayer(null, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);

  const loadedTrackKeyRef = useRef<string | null>(null);
  const loadedFamilyRef = useRef<RiwayaFamily>(riwayaFamily);
  const pendingSeekMsRef = useRef<number | null>(null);
  const pendingPlayAfterSeekRef = useRef(false);
  const playRequestSeqRef = useRef(0);
  const audioModeConfiguredRef = useRef(false);
  const loopCooldownRef = useRef(false);
  const finishedHandledRef = useRef(false);
  const playbackRateRef = useRef(playbackRate);
  playbackRateRef.current = playbackRate;

  // Configure background playback on native platforms.
  useEffect(() => {
    if (Platform.OS === 'web' || audioModeConfiguredRef.current) return;
    audioModeConfiguredRef.current = true;
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMixPersistent',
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

  useEffect(() => {
    if (status.playing) {
      setIsPendingPlay(false);
    }
  }, [status.playing]);

  useEffect(() => {
    if (!status.error) return;
    setLoading(false);
    setIsPendingPlay(false);
    setError(status.error);
  }, [status.error]);

  // Reset active playback if user switches between Hafs and Warsh mushaf.
  useEffect(() => {
    if (loadedFamilyRef.current === riwayaFamily) return;
    loadedFamilyRef.current = riwayaFamily;
    playRequestSeqRef.current += 1;
    loadedTrackKeyRef.current = null;
    pendingSeekMsRef.current = null;
    pendingPlayAfterSeekRef.current = false;
    setIsPendingPlay(false);
    setPendingSeekMs(null);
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
  const effectivePositionMs =
    pendingSeekMs !== null ? pendingSeekMs : positionMs;

  const activeAyah: ActiveAyahMatch | null = useMemo(() => {
    if (!currentTrack?.ayahTimings.length) return null;
    return findActiveAyahAtPosition(
      currentTrack.ayahTimings,
      effectivePositionMs,
      currentTrack.surahNumber,
    );
  }, [currentTrack, effectivePositionMs]);

  const activeWord: ActiveWordMatch | null = useMemo(() => {
    if (!currentTrack || !activeAyah || !currentTrack.wordsByAyah.size) {
      return null;
    }
    return findActiveWordAtPosition(
      currentTrack.wordsByAyah,
      currentTrack.surahNumber,
      activeAyah.aya,
      effectivePositionMs,
      riwayaFamily === 'hafs',
    );
  }, [activeAyah, currentTrack, effectivePositionMs, riwayaFamily]);

  useEffect(() => {
    if (activeAyah && (status.playing || currentTrack)) {
      const next = { surah: activeAyah.surah, aya: activeAyah.aya };
      setAudioActiveAyah((prev) =>
        prev && prev.surah === next.surah && prev.aya === next.aya
          ? prev
          : next,
      );
    } else if (!currentTrack) {
      setAudioActiveAyah((prev) => (prev === null ? prev : null));
    }
  }, [activeAyah, currentTrack, setAudioActiveAyah, status.playing]);

  useEffect(() => {
    if (activeWord && (status.playing || currentTrack)) {
      const next = {
        surah: activeWord.surah,
        aya: activeWord.aya,
        position: activeWord.position,
      };
      setAudioActiveWord((prev) =>
        prev &&
        prev.surah === next.surah &&
        prev.aya === next.aya &&
        prev.position === next.position
          ? prev
          : next,
      );
    } else if (!currentTrack) {
      setAudioActiveWord((prev) => (prev === null ? prev : null));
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

  const executeSeekAndMaybePlay = useCallback(
    (seekMs: number, shouldPlay: boolean, requestSeq: number) => {
      const targetSec = seekMs / 1000;
      void player
        .seekTo(targetSec)
        .catch(() => undefined)
        .finally(() => {
          if (playRequestSeqRef.current !== requestSeq) return;
          try {
            player.setPlaybackRate(playbackRateRef.current);
            if (shouldPlay) {
              player.play();
            }
          } catch {
            // Ignore transient playback setup errors.
          }
        });
    },
    [player],
  );

  const playSurahAyah = useCallback(
    async (
      surahNumber: number,
      ayaNumber = 1,
      wordPosition = 1,
      overrideRecitation?: Mp3QuranV4Recitation,
      qualityOverride?: AudioStreamQuality,
    ) => {
      const requestSeq = ++playRequestSeqRef.current;
      const reciter = overrideRecitation ?? selectedRecitation;
      const quality = qualityOverride ?? streamQuality;
      const trackKey = `${reciter.code}:${surahNumber}:${quality}`;
      const isWeb = Platform.OS === 'web';
      setError(null);
      setLoading(true);
      setIsPendingPlay(true);
      finishedHandledRef.current = false;

      try {
        const trackPromise = fetchMp3QuranV4SurahTrack(
          reciter,
          surahNumber,
          resolveSurahName(surahNumber),
        );

        const isNewTrack = loadedTrackKeyRef.current !== trackKey;
        if (isNewTrack) {
          loadedTrackKeyRef.current = trackKey;
          pendingSeekMsRef.current = null;
          pendingPlayAfterSeekRef.current = true;
          try {
            player.pause();
          } catch {
            // Ignore if player wasn't playing.
          }

          if (isWeb) {
            // Browsers only allow audible playback when play() runs inside the
            // original user gesture, so start the CDN/legacy source before any await.
            player.replace({
              uri: buildSurahAudioQualityUrl(reciter, surahNumber, quality),
            });
            try {
              player.setPlaybackRate(playbackRateRef.current);
            } catch {
              // Ignore rate setup before the source is ready.
            }
            try {
              player.play();
            } catch {
              // Playback failures are surfaced through status.error.
            }
          }
        }

        const track = await trackPromise;
        if (playRequestSeqRef.current !== requestSeq) return;

        const seekMs = findStartMsForTarget(
          track,
          reciter.riwayaFamily,
          ayaNumber,
          wordPosition,
        );

        setPendingSeekMs(seekMs);
        setCurrentTrack(track);
        applyLockScreen(track, reciter);

        if (isWeb) {
          try {
            await player.seekTo(seekMs / 1000);
            pendingSeekMsRef.current = null;
          } catch {
            pendingSeekMsRef.current = seekMs;
          }
          if (playRequestSeqRef.current !== requestSeq) return;
          pendingPlayAfterSeekRef.current = false;
          try {
            player.setPlaybackRate(playbackRateRef.current);
            player.play();
          } catch {
            // Ignore transient playback setup errors.
          }
          return;
        }

        if (isNewTrack) {
          const cachedUri = await getCachedAudioUri(
            reciter.code,
            surahNumber,
            quality,
          );
          if (playRequestSeqRef.current !== requestSeq) return;

          const remoteUri = resolveSurahAudioFileUrl(track, quality);
          // Capture load state before replacing: when switching from an already-loaded
          // surah, `player.isLoaded` can still read true synchronously for the old track.
          const wasLoadedBeforeReplace = player.isLoaded;
          pendingSeekMsRef.current = seekMs;
          pendingPlayAfterSeekRef.current = true;
          player.replace({ uri: cachedUri ?? remoteUri });
          try {
            player.setPlaybackRate(playbackRateRef.current);
          } catch {
            // Ignore rate setup before the source is ready.
          }
          if (!cachedUri) {
            void cacheSurahAudio(reciter.code, surahNumber, remoteUri, quality);
          }
          if (!wasLoadedBeforeReplace && player.isLoaded) {
            pendingSeekMsRef.current = null;
            pendingPlayAfterSeekRef.current = false;
            executeSeekAndMaybePlay(seekMs, true, requestSeq);
          }
          return;
        }

        if (!player.isLoaded) {
          pendingSeekMsRef.current = seekMs;
          pendingPlayAfterSeekRef.current = true;
          return;
        }
        try {
          await player.seekTo(seekMs / 1000);
          pendingSeekMsRef.current = null;
        } catch {
          pendingSeekMsRef.current = seekMs;
        }
        if (playRequestSeqRef.current !== requestSeq) return;
        pendingPlayAfterSeekRef.current = false;
        try {
          player.setPlaybackRate(playbackRateRef.current);
          player.play();
        } catch {
          // Ignore transient playback setup errors.
        }
      } catch (err) {
        if (playRequestSeqRef.current !== requestSeq) return;
        loadedTrackKeyRef.current = null;
        pendingSeekMsRef.current = null;
        pendingPlayAfterSeekRef.current = false;
        setIsPendingPlay(false);
        setPendingSeekMs(null);
        setError(
          err instanceof Error ? err.message : 'تعذر تشغيل التلاوة حاليًا',
        );
      } finally {
        if (playRequestSeqRef.current === requestSeq) {
          setLoading(false);
        }
      }
    },
    [
      applyLockScreen,
      executeSeekAndMaybePlay,
      player,
      resolveSurahName,
      selectedRecitation,
      streamQuality,
    ],
  );

  // Apply the pending seek and start playback once the new track is ready.
  useEffect(() => {
    if (pendingSeekMsRef.current === null) return;
    if (!player.isLoaded) return;
    const targetSeekMs = pendingSeekMsRef.current;
    const shouldPlay = pendingPlayAfterSeekRef.current;
    pendingSeekMsRef.current = null;
    pendingPlayAfterSeekRef.current = false;
    executeSeekAndMaybePlay(
      targetSeekMs,
      shouldPlay,
      playRequestSeqRef.current,
    );
  }, [executeSeekAndMaybePlay, player, status]);

  // Release the pending seek lock once reported playback position catches up.
  useEffect(() => {
    if (pendingSeekMs === null || pendingSeekMsRef.current !== null) return;
    if (Math.abs(positionMs - pendingSeekMs) < 2000) {
      setPendingSeekMs(null);
      return;
    }
    const timer = setTimeout(() => {
      setPendingSeekMs(null);
    }, 1500);
    return () => clearTimeout(timer);
  }, [pendingSeekMs, positionMs]);

  // Trigger playback whenever external callers (e.g. Tafseer popup) pick an ayah/word.
  useEffect(() => {
    if (!targetAyah) return;
    const { surah, aya, wordPosition } = targetAyah;
    setTargetAyah(null);
    void playSurahAyah(surah, aya, wordPosition ?? 1);
  }, [playSurahAyah, setTargetAyah, targetAyah]);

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
    if (
      !status.playing ||
      !currentTrack?.ayahTimings.length ||
      pendingSeekMs !== null
    ) {
      return;
    }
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
    pendingSeekMs,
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
      setIsPendingPlay(false);
      player.pause();
      return;
    }

    const activeIsOnCurrentPage =
      !pageBounds ||
      (activeAyah != null &&
        isVerseInPageBounds(
          { surah: activeAyah.surah, verse: activeAyah.aya },
          pageBounds,
        ));

    if (
      !currentTrack ||
      loadedTrackKeyRef.current === null ||
      !activeIsOnCurrentPage
    ) {
      void playSurahAyah(defaultSurah, defaultAya, defaultWordPosition);
      return;
    }

    setIsPendingPlay(true);
    player.play();
  }, [
    activeAyah,
    currentTrack,
    defaultAya,
    defaultSurah,
    defaultWordPosition,
    pageBounds,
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
        setPendingSeekMs(nextTiming.startMs);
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
        setPendingSeekMs(prevTiming.startMs);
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

  const cycleStreamQuality = useCallback(() => {
    const next = getNextStreamQuality(streamQuality, Platform.OS);
    if (next === streamQuality) return;
    setStreamQuality(next);
    if (currentTrack) {
      loadedTrackKeyRef.current = null;
      void playSurahAyah(
        currentTrack.surahNumber,
        activeAyah?.aya ?? 1,
        activeWord?.position ?? 1,
        undefined,
        next,
      );
    }
  }, [
    activeAyah?.aya,
    activeWord?.position,
    currentTrack,
    playSurahAyah,
    setStreamQuality,
    streamQuality,
  ]);

  const toggleAutoPageTurn = useCallback(() => {
    setAutoPageTurn((prev) => !prev);
  }, [setAutoPageTurn]);

  const toggleContinueNextSurah = useCallback(() => {
    setContinueNextSurah((prev) => !prev);
  }, [setContinueNextSurah]);

  const toggleAyahHighlight = useCallback(() => {
    setAyahHighlightEnabled((prev) => !prev);
  }, [setAyahHighlightEnabled]);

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

  const resetTrack = useCallback(() => {
    playRequestSeqRef.current += 1;
    loadedTrackKeyRef.current = null;
    pendingSeekMsRef.current = null;
    pendingPlayAfterSeekRef.current = false;
    finishedHandledRef.current = false;
    setPendingSeekMs(null);
    setIsPendingPlay(false);
    setLoading(false);
    setError(null);
    setCurrentTrack(null);
    setAudioActiveAyah(null);
    setAudioActiveWord(null);
    try {
      player.pause();
    } catch {
      // Ignore cleanup errors.
    }
  }, [player, setAudioActiveAyah, setAudioActiveWord]);

  const stop = useCallback(() => {
    resetTrack();
    setTargetAyah(null);
    try {
      if (Platform.OS !== 'web') {
        player.clearLockScreenControls();
      }
    } catch {
      // Ignore cleanup errors.
    }
  }, [player, resetTrack, setTargetAyah]);

  return {
    riwayaFamily,
    recitations,
    selectedRecitation,
    currentTrack,
    activeAyah,
    activeWord,
    status,
    playbackRate,
    streamQuality,
    repeatMode,
    autoPageTurn,
    continueNextSurah,
    ayahHighlightEnabled,
    loading,
    isPendingPlay,
    error,
    togglePlayPause,
    playSurahAyah,
    nextAyah,
    prevAyah,
    cyclePlaybackRate,
    cycleRepeatMode,
    cycleStreamQuality,
    toggleAutoPageTurn,
    toggleContinueNextSurah,
    toggleAyahHighlight,
    selectRecitation,
    resetTrack,
    stop,
  };
}
