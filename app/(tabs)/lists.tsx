import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ChapterList,
  Seo,
  SurahList,
  ThemedText,
  ThemedView,
  TopTabs,
} from '@/components';
import { BookOpenIcon } from '@/components/icons';
import { useAppColorScheme, useColors, useResponsiveLayout } from '@/hooks';
import { ListTabs } from '@/types';
import { layoutDirectionStyle } from '@/utils/layoutDirection';

export default function ListsScreen() {
  const [activeTab, setActiveTab] = useState<ListTabs>('surahs');
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useAppColorScheme();
  const { cardColor, primaryColor, textColor } = useColors();
  const { contentMaxWidth } = useResponsiveLayout();

  const headerBg = colorScheme === 'dark' ? '#121212' : cardColor;
  const borderColor =
    colorScheme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';

  return (
    <ThemedView style={styles.container}>
      <Seo
        title="القوائم"
        description="قائمة السور والأجزاء - المصحف المفتوح"
      />
      <View
        style={[
          styles.headerWrapper,
          {
            paddingTop: insets.top,
            backgroundColor: headerBg,
            borderBottomColor: borderColor,
          },
        ]}
      >
        <View style={[styles.headerBar, { maxWidth: contentMaxWidth }]}>
          <ThemedText
            numberOfLines={1}
            style={[styles.headerTitle, { color: textColor }]}
          >
            الفهرس
          </ThemedText>

          <Pressable
            onPress={() => router.navigate('/')}
            hitSlop={8}
            style={({ pressed }) => [
              styles.returnButton,
              {
                borderColor: primaryColor + '33',
                backgroundColor: primaryColor + '14',
                opacity: pressed ? 0.7 : 1,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="العودة إلى المصحف"
          >
            <BookOpenIcon size={18} color={primaryColor} weight="fill" />
            <ThemedText style={[styles.returnLabel, { color: primaryColor }]}>
              المصحف
            </ThemedText>
          </Pressable>
        </View>
      </View>

      <TopTabs
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        includeTopInset={false}
      />
      <ThemedView style={styles.listContainer}>
        {activeTab === 'juzs' && <ChapterList />}
        {activeTab === 'surahs' && <SurahList />}
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerWrapper: {
    width: '100%',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerBar: {
    height: 52,
    width: '100%',
    alignSelf: 'center',
    ...layoutDirectionStyle('ltr'),
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    gap: 12,
  },
  headerTitle: {
    flex: 1,
    fontFamily: 'Tajawal_700Bold',
    fontSize: 19,
    textAlign: 'right',
    writingDirection: 'rtl',
    includeFontPadding: false,
  },
  returnButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  returnLabel: {
    fontFamily: 'Tajawal_700Bold',
    fontSize: 14,
    includeFontPadding: false,
  },
  listContainer: {
    flex: 1,
    paddingTop: 5,
    paddingBottom: 10,
  },
});
