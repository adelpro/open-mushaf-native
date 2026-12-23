import React from 'react';
import { Platform, View } from 'react-native';

import { router } from 'expo-router';
import * as Progress from 'react-native-progress';

import type { AhkamUnavailableReason } from '@/components/AhkamUnavailableModal';
import {
  ArrowsInSimpleIcon,
  ArrowsOutIcon,
  ArrowsOutSimpleIcon,
  BookmarkSimpleIcon,
  CheckIcon,
  CompassIcon,
  HeadphonesIcon,
  MagnifyingGlassIcon,
  PaletteIcon,
} from '@/components/icons';
import type { AhkamAvailability } from '@/utils/ahkamCapability';
import {
  enterWebFullscreen,
  exitWebFullscreen,
  nextReaderDisplayMode,
  type ReaderDisplayMode,
  sanitizeReaderDisplayMode,
} from '@/utils/displayMode';

import type { TopMenuActionId } from './actionsRegistry';
import { styles } from './styles';

interface ExecuteActionDeps {
  dismissTopMenu: (visible: boolean) => void;
  displayMode: ReaderDisplayMode;
  setDisplayMode: React.Dispatch<React.SetStateAction<ReaderDisplayMode>>;
  setAudioVisible: React.Dispatch<React.SetStateAction<boolean>>;
  setAhkamVisible: React.Dispatch<React.SetStateAction<boolean>>;
  ahkamAvailability: AhkamAvailability;
  onShowAhkamUnavailable: (reason: AhkamUnavailableReason) => void;
  onBeforeExecute?: () => void;
}

/** Runs the navigation or state toggle associated with a TopMenu action id. */
export function executeTopMenuAction(
  id: TopMenuActionId,
  {
    dismissTopMenu,
    displayMode,
    setDisplayMode,
    setAudioVisible,
    setAhkamVisible,
    ahkamAvailability,
    onShowAhkamUnavailable,
    onBeforeExecute,
  }: ExecuteActionDeps,
): void {
  onBeforeExecute?.();
  dismissTopMenu(false);
  switch (id) {
    case 'fullscreen': {
      const nextMode = nextReaderDisplayMode(displayMode);
      setDisplayMode(nextMode);
      if (Platform.OS === 'web') {
        if (nextMode === 'immersive') {
          void enterWebFullscreen();
        } else {
          void exitWebFullscreen();
        }
      }
      break;
    }
    case 'tracker':
      router.push('/tracker');
      break;
    case 'search':
      router.push('/search');
      break;
    case 'navigation':
      router.push('/navigation');
      break;
    case 'audio':
      setAudioVisible((prev) => !prev);
      break;
    case 'ahkam':
      if (ahkamAvailability === 'available') {
        setAhkamVisible((prev) => !prev);
      } else {
        onShowAhkamUnavailable(ahkamAvailability);
      }
      break;
    case 'bookmarks':
      router.push('/bookmarks');
      break;
  }
}

interface RenderActionIconOptions {
  size: number;
  color: string;
  displayMode: ReaderDisplayMode;
  audioVisible: boolean;
  ahkamVisible: boolean;
  ahkamAvailability: AhkamAvailability;
  progressValue: number;
  progressTrack: string;
}

/** Renders the Phosphor icon or daily-progress ring for a TopMenu action id. */
export function renderTopMenuActionIcon(
  id: TopMenuActionId,
  {
    size,
    color,
    displayMode,
    audioVisible,
    ahkamVisible,
    ahkamAvailability,
    progressValue,
    progressTrack,
  }: RenderActionIconOptions,
): React.ReactNode {
  switch (id) {
    case 'fullscreen': {
      const mode = sanitizeReaderDisplayMode(displayMode);
      if (mode === 'normal') {
        return <ArrowsOutSimpleIcon size={size} color={color} />;
      }
      if (mode === 'fullscreen') {
        return <ArrowsOutIcon size={size} color={color} />;
      }
      return <ArrowsInSimpleIcon size={size} color={color} />;
    }
    case 'tracker':
      return (
        <View style={styles.progressContainer}>
          <Progress.Circle
            size={22}
            progress={progressValue}
            color={color}
            showsText={false}
            thickness={3}
            borderWidth={0}
            unfilledColor={progressTrack}
          />
          {progressValue === 1 && (
            <View style={styles.checkmarkContainer}>
              <CheckIcon size={12} weight="bold" color={color} />
            </View>
          )}
        </View>
      );
    case 'search':
      return <MagnifyingGlassIcon size={size} color={color} />;
    case 'navigation':
      return <CompassIcon size={size} color={color} />;
    case 'audio':
      return (
        <HeadphonesIcon
          size={size}
          weight={audioVisible ? 'fill' : 'regular'}
          color={color}
        />
      );
    case 'ahkam':
      return (
        <PaletteIcon
          size={size}
          weight={
            ahkamVisible && ahkamAvailability === 'available'
              ? 'fill'
              : 'regular'
          }
          color={color}
        />
      );
    case 'bookmarks':
      return <BookmarkSimpleIcon size={size} color={color} />;
  }
}
