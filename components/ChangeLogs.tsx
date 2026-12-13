import { useEffect, useMemo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { CheckCircleIcon, SparkleIcon } from 'phosphor-react-native';

import changeLogsJSON from '@/assets/changelogs.json';
import { ThemedButton } from '@/components/ThemedButton';
import { ThemedText } from '@/components/ThemedText';
import { NativeBottomSheet } from '@/components/ui';
import { useColors } from '@/hooks';
import { getAppVersion } from '@/utils';

interface ChangeLogsProps {
  /** Controls the visibility of the What's New bottom sheet. */
  visible: boolean;
  /** Callback fired when the user closes the sheet. */
  onClose: () => void;
}

const platformLogsMap: Record<string, string[]> = {
  android: changeLogsJSON.android,
  ios: changeLogsJSON.ios,
  web: changeLogsJSON.web,
};

/**
 * Upgraded "What's New" experience backed by `NativeBottomSheet` (`@expo/ui`).
 * Displays concise scannable cards with version pill and auto-closes if empty.
 */
export function ChangeLogs({ visible, onClose }: ChangeLogsProps) {
  const { cardColor, primaryColor, textColor, iconColor } = useColors();

  const changeLogs = useMemo(() => {
    const allLogs = changeLogsJSON.all ?? [];
    const platformLogs = platformLogsMap[Platform.OS] ?? [];
    return [...allLogs, ...platformLogs];
  }, []);

  useEffect(() => {
    if (visible && changeLogs.length === 0) {
      onClose();
    }
  }, [visible, changeLogs.length, onClose]);

  if (!visible || changeLogs.length === 0) {
    return null;
  }

  return (
    <NativeBottomSheet
      isPresented={visible}
      onDismiss={onClose}
      containerColor={cardColor}
      snapPoints={['half', 'full']}
    >
      <View style={styles.sheetBody}>
        <View style={styles.headerRow}>
          <View
            style={[styles.badge, { backgroundColor: primaryColor + '1A' }]}
          >
            <SparkleIcon size={16} weight="fill" color={primaryColor} />
            <ThemedText style={[styles.badgeText, { color: primaryColor }]}>
              الإصدار {getAppVersion()}
            </ThemedText>
          </View>
        </View>

        <ThemedText style={[styles.title, { color: textColor }]}>
          ما الجديد في مُبين
        </ThemedText>

        <View style={styles.cards}>
          {changeLogs.map((log, index) => (
            <View
              key={index}
              style={[styles.logCard, { borderColor: iconColor + '25' }]}
            >
              <CheckCircleIcon
                size={18}
                weight="fill"
                color={primaryColor}
                style={styles.logIcon}
              />
              <ThemedText style={[styles.logText, { color: textColor }]}>
                {log}
              </ThemedText>
            </View>
          ))}
        </View>

        <ThemedButton
          inline
          variant="primary"
          style={styles.continueButton}
          onPress={onClose}
          accessibilityLabel="متابعة القراءة"
        >
          {'متابعة القراءة'}
        </ThemedButton>
      </View>
    </NativeBottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetBody: {
    gap: 14,
    paddingHorizontal: 6,
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 12,
    fontFamily: 'Tajawal_700Bold',
  },
  title: {
    fontSize: 21,
    lineHeight: 28,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
  },
  continueButton: {
    width: '100%',
    minHeight: 48,
  },
  cards: {
    gap: 10,
  },
  logCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  logIcon: {
    marginTop: 2,
  },
  logText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'left',
    fontFamily: 'Tajawal_400Regular',
  },
});
