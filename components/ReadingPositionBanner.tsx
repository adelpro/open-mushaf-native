import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';

import { useRouter } from 'expo-router';
import { useAtom, useSetAtom } from 'jotai/react';
import {
  ArrowUpRightIcon,
  BookmarkSimpleIcon,
  CaretDownIcon,
  CaretUpIcon,
} from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  READING_BANNER_HEIGHT_CLOSED,
  READING_BANNER_HEIGHT_OPEN,
} from '@/constants';
import { useColors, useCurrentPage, useResponsiveLayout } from '@/hooks';
import { readingBannerCollapsedState, yesterdayPage } from '@/jotai/atoms';

import { ThemedButton } from './ThemedButton';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

/**
 * An overlay banner component that only displays when a user navigates away from their saved reading position.
 * Features controls for returning to the exact saved page instantly or overriding the bookmark with the current page.
 *
 * @returns A collapsible banner or `null` if the user is not in a temporary navigation state.
 */
export function ReadingPositionBanner() {
  const [isCollapsed, setIsCollapsed] = useAtom(readingBannerCollapsedState);
  const setYesterdayPageValue = useSetAtom(yesterdayPage);

  const HEIGHT = isCollapsed
    ? READING_BANNER_HEIGHT_CLOSED
    : READING_BANNER_HEIGHT_OPEN;

  const { isTemporaryNavigation, currentPage, currentSavedPage } =
    useCurrentPage();
  const router = useRouter();
  const { tintColor, cardColor, primaryColor } = useColors();
  const insets = useSafeAreaInsets();
  const { contentMaxWidth } = useResponsiveLayout();

  if (!isTemporaryNavigation) {
    return null;
  }

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  const handleReturnToSavedPosition = () => {
    router.push({
      pathname: '/',
      params: { page: currentSavedPage.toString() },
    });
  };

  const handleSaveCurrentPosition = () => {
    router.push({
      pathname: '/',
      params: { page: currentPage.toString() },
    });
    setYesterdayPageValue({
      value: currentPage,
      date: new Date().toDateString(),
    });
  };

  return (
    <ThemedView
      style={[
        styles.container,
        { maxWidth: contentMaxWidth },
        {
          height: HEIGHT + insets.top,
          paddingTop: insets.top,
          paddingLeft: insets.left,
          paddingRight: insets.right,
          backgroundColor: cardColor,
        },
      ]}
    >
      <TouchableOpacity
        style={styles.toggleIcon}
        onPress={toggleCollapse}
        accessibilityRole="button"
        accessibilityLabel={
          isCollapsed ? 'توسيع شريط موضع القراءة' : 'طي شريط موضع القراءة'
        }
        accessibilityHint="اضغط لتبديل عرض خيارات موضع القراءة"
      >
        <ThemedView
          style={[styles.headerContainer, { backgroundColor: 'transparent' }]}
        >
          <ThemedText
            style={[
              styles.text,
              { color: tintColor, fontFamily: 'Tajawal_400Regular' },
            ]}
          >
            العودة إلى موضع القراءة (صفحة {currentSavedPage})
          </ThemedText>
          {isCollapsed ? (
            <CaretDownIcon size={28} color={tintColor} />
          ) : (
            <CaretUpIcon size={28} color={tintColor} />
          )}
        </ThemedView>
      </TouchableOpacity>

      {!isCollapsed && (
        <ThemedView
          style={[styles.buttonsContainer, { backgroundColor: cardColor }]}
        >
          <ThemedButton
            inline
            variant="primary"
            style={styles.button}
            onPress={handleSaveCurrentPosition}
            accessibilityLabel="حفظ موضع الحالي"
            accessibilityHint={`حفظ موضع الحالي ${currentPage}`}
          >
            <BookmarkSimpleIcon size={18} weight="fill" color="white" />
            {'حفظ'}
          </ThemedButton>

          <ThemedButton
            inline
            variant="outlined-primary"
            style={[styles.button, { backgroundColor: cardColor }]}
            onPress={handleReturnToSavedPosition}
            accessibilityLabel="العودة إلى موضع القراءة"
            accessibilityHint={`العودة إلى موضع القراءة ${currentSavedPage}`}
          >
            <ArrowUpRightIcon size={18} color={primaryColor} />
            {'العودة'}
          </ThemedButton>
        </ThemedView>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    width: '100%',
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginHorizontal: 'auto',
    elevation: 2,
    gap: 15,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  text: {
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'right',
    flexShrink: 1,
    marginRight: 10,
  },
  button: {
    flex: 1,
    maxWidth: 180,
    minHeight: 46,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'stretch',
    gap: 12,
    width: '100%',
    marginTop: 5,
  },
  toggleIcon: {
    width: '100%',
    minHeight: 44,
    justifyContent: 'center',
    padding: 4,
    margin: 2,
  },
});
