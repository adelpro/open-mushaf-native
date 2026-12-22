import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { useAtom } from 'jotai/react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { mushafRiwaya } from '@/jotai/atoms';

import { RiwayaSelector } from './RiwayaSelector';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

/**
 * A setting component integrating `RiwayaSelector` to manipulate the active `mushafRiwaya` atom.
 *
 * @returns An interactive UI block explicitly for mutating the global Riwaya state.
 */
export function SelectRiwaya() {
  const [mushafRiwayaValue, setMushafRiwayaValue] = useAtom(mushafRiwaya);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ThemedView style={styles.container}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <ThemedView style={styles.contentContainer}>
            <ThemedText
              type="defaultSemiBold"
              style={[styles.itemText, { width: '100%' }]}
            >
              يرجى اختيار الرواية
            </ThemedText>
            <RiwayaSelector
              value={mushafRiwayaValue}
              onChange={setMushafRiwayaValue}
              variant="grid"
            />
          </ThemedView>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: {
    width: '100%',
    height: '100%',
    paddingHorizontal: 20,
    margin: 10,
  },
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  scroll: {
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
  },
  contentContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    maxWidth: 600,
  },
  itemText: {
    fontSize: 20,
    fontFamily: 'Tajawal_700Bold',
    paddingVertical: 8,
    paddingHorizontal: 5,
    textAlign: 'center',
    marginBottom: 20,
  },
});
