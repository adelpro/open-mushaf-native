import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';

import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';
import { useAtom, useAtomValue, useSetAtom } from 'jotai/react';

import {
  audioActiveAyah,
  audioPlaybackRate,
  AudioPlaybackRate,
  audioRepeatMode,
  AudioRepeatMode,
  audioTargetAyah,
  selectedRecitationId,
} from '@/jotai/atoms';
import {
  cacheSurahAudio,
  getCachedAudioUri,
} from '@/utils/downloads/audioCache';
import {
  ActiveAyahMatch,
  FALLBACK_ITQAN_RECITATIONS,
  fetchItqanRecitations,
  fetchItqanSurahTrack,
  findActiveAyahAtPosition,
  ItqanRecitation,
  ItqanSurahTrack,
} from '@/utils/itqanAudio';

const PLAYBACK_RATES: AudioPlaybackRate[] = [1, 1.25, 1.5];
const REPEAT_MODES: AudioRepeatMode[] = ['off', 'ayah', 'page'];

export function useItqanAudioPlayer(defaultSurah = 1, defaultAya = 1) {
  const [recitationId, setRecitationId] = useAtom(selectedRecitationId);
  const [playbackRate, setPlaybackRate] = useAtom(audioPlaybackRate);
  const [repeatMode, setRepeatMode] = useAtom(audioRepeatMode);
  const targetAyah = useAtomValue(audioTargetAyah);
  const setAudioActiveAyah = useSetAtom(audioActiveAyah);

  const [recitations, setRecitations] = useState<ItqanRecitation[]>(
    FALLBACK_ITQAN_RECITATIONS,
  );
  const [currentTrack, setCurrentTrack] = useState<ItqanSurahTrack | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const player = useAudioPlayer(null, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);

  const loadedTrackKeyRef = useRef<string | null>(null);
  const pendingSeekMsRef = useRef<number | null>(null);
  const audioModeConfiguredRef = useRef(false);
  const loopCooldownRef = useRef(false);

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

  // Load reciters list from Itqan CMS (falls back cleanly when offline).
  useEffect(() => {
    let active = true;
    fetchItqanRecitations().then((list) => {
      if (active && list.length > 0) setRecitations(list);
    });
    return () => {
      active = false;
    };
  }, []);

  const selectedRecitation = useMemo(
    () =>
      recitations.find((r) => r.id === recitationId) ??
      recitations[0] ??
      FALLBACK_ITQAN_RECITATIONS[0],
    [recitations, recitationId],
  );

  const activeAyah: ActiveAyahMatch | null = useMemo(() => {
    if (!currentTrack?.ayahsTimings.length) return null;
    return findActiveAyahAtPosition(
      currentTrack.ayahsTimings,
      (status.currentTime ?? 0) * 1000,
    );
  }, [currentTrack, status.currentTime]);

  useEffect(() => {
    if (activeAyah && (status.playing || currentTrack)) {
      setAudioActiveAyah({ surah: activeAyah.surah, aya: activeAyah.aya });
    } else if (!currentTrack) {
      setAudioActiveAyah(null);
    }
  }, [activeAyah, currentTrack, setAudioActiveAyah, status.playing]);

  const applyLockScreen = useCallback(
    (track: ItqanSurahTrack, reciter: ItqanRecitation) => {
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

  const playSurahAyah = useCallback(
    async (
      surahNumber: number,
      ayaNumber = 1,
      overrideRecitationId?: number,
    ) => {
      const activeRecId = overrideRecitationId ?? recitationId;
      const trackKey = `${activeRecId}:${surahNumber}`;
      setError(null);
      setLoading(true);

      try {
        const track = await fetchItqanSurahTrack(activeRecId, surahNumber);
        setCurrentTrack(track);

        const targetKey = `${surahNumber}:${ayaNumber}`;
        const matchedTiming =
          track.ayahsTimings.find((t) => t.ayahKey === targetKey) ??
          track.ayahsTimings[0];
        const seekMs = matchedTiming ? matchedTiming.startMs : 0;

        if (loadedTrackKeyRef.current !== trackKey) {
          loadedTrackKeyRef.current = trackKey;
          pendingSeekMsRef.current = seekMs;
          const cachedUri = await getCachedAudioUri(activeRecId, surahNumber);
          const sourceUri = cachedUri ?? track.audioUrl;
          player.replace({ uri: sourceUri });
          player.setPlaybackRate(playbackRate);
          player.play();

          const reciter =
            recitations.find((r) => r.id === activeRecId) ?? selectedRecitation;
          applyLockScreen(track, reciter);

          if (!cachedUri) {
            void cacheSurahAudio(activeRecId, surahNumber, track.audioUrl);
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
      recitationId,
      recitations,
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

  // Trigger playback whenever external callers (e.g. Tafseer popup) pick an ayah.
  useEffect(() => {
    if (!targetAyah) return;
    void playSurahAyah(targetAyah.surah, targetAyah.aya);
  }, [playSurahAyah, targetAyah]);

  // Sync playback rate changes immediately.
  useEffect(() => {
    try {
      player.setPlaybackRate(playbackRate);
    } catch {
      // Ignore before source is loaded.
    }
  }, [playbackRate, player]);

  // Ayah / Page repeat handling.
  useEffect(() => {
    if (!status.playing || !currentTrack?.ayahsTimings.length) return;

    if (repeatMode === 'ayah' && activeAyah) {
      const posMs = status.currentTime * 1000;
      if (posMs >= activeAyah.timing.endMs - 180 && !loopCooldownRef.current) {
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
    repeatMode,
    status.currentTime,
    status.playing,
  ]);

  useEffect(() => {
    if (status.didJustFinish && repeatMode === 'page') {
      void player.seekTo(0).then(() => player.play());
    }
  }, [player, repeatMode, status.didJustFinish]);

  const togglePlayPause = useCallback(() => {
    if (!currentTrack || loadedTrackKeyRef.current === null) {
      void playSurahAyah(
        targetAyah?.surah ?? defaultSurah,
        targetAyah?.aya ?? defaultAya,
      );
      return;
    }
    if (status.playing) {
      player.pause();
    } else {
      player.play();
    }
  }, [
    currentTrack,
    defaultAya,
    defaultSurah,
    player,
    playSurahAyah,
    status.playing,
    targetAyah,
  ]);

  const nextAyah = useCallback(() => {
    if (!currentTrack?.ayahsTimings.length) return;
    const nextIdx = activeAyah
      ? Math.min(activeAyah.index + 1, currentTrack.ayahsTimings.length - 1)
      : 0;
    const nextTiming = currentTrack.ayahsTimings[nextIdx];
    if (nextTiming) {
      void player.seekTo(nextTiming.startMs / 1000);
    }
  }, [activeAyah, currentTrack, player]);

  const prevAyah = useCallback(() => {
    if (!currentTrack?.ayahsTimings.length) return;
    const prevIdx = activeAyah ? Math.max(activeAyah.index - 1, 0) : 0;
    const prevTiming = currentTrack.ayahsTimings[prevIdx];
    if (prevTiming) {
      void player.seekTo(prevTiming.startMs / 1000);
    }
  }, [activeAyah, currentTrack, player]);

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

  const selectRecitation = useCallback(
    (nextId: number) => {
      setRecitationId(nextId);
      loadedTrackKeyRef.current = null;
      if (currentTrack) {
        void playSurahAyah(
          currentTrack.surahNumber,
          activeAyah?.aya ?? 1,
          nextId,
        );
      }
    },
    [activeAyah?.aya, currentTrack, playSurahAyah, setRecitationId],
  );

  const stop = useCallback(() => {
    setAudioActiveAyah(null);
    try {
      player.pause();
      if (Platform.OS !== 'web') {
        player.clearLockScreenControls();
      }
    } catch {
      // Ignore cleanup errors.
    }
  }, [player, setAudioActiveAyah]);

  return {
    recitations,
    selectedRecitation,
    currentTrack,
    activeAyah,
    status,
    playbackRate,
    repeatMode,
    loading,
    error,
    togglePlayPause,
    playSurahAyah,
    nextAyah,
    prevAyah,
    cyclePlaybackRate,
    cycleRepeatMode,
    selectRecitation,
    stop,
  };
}
