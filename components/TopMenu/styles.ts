/**
 * StyleSheet for the Mushaf TopMenu hairline bar and More sheet.
 */
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    zIndex: 2,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    width: '100%',
    backgroundColor: 'transparent',
  },
  topMenu: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingBottom: 10,
    gap: 10,
  },
  contextTrigger: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    paddingVertical: 2,
    gap: 2,
  },
  surahName: {
    fontFamily: 'Tajawal_700Bold',
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'left',
    includeFontPadding: false,
  },
  surahNameCompact: {
    fontSize: 14,
    lineHeight: 19,
  },
  metaCaption: {
    fontFamily: 'Tajawal_500Medium',
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'left',
    includeFontPadding: false,
  },
  metaCaptionCompact: {
    fontSize: 11,
    lineHeight: 14,
  },
  actionsSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetContainer: {
    paddingVertical: 4,
    gap: 8,
    maxHeight: '100%',
  },
  sheetHeader: {
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  sheetTitle: {
    fontSize: 16,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'center',
    includeFontPadding: false,
  },
  sheetSubtitle: {
    fontSize: 12,
    fontFamily: 'Tajawal_500Medium',
    textAlign: 'center',
    includeFontPadding: false,
  },
  bookViewBlock: {
    paddingHorizontal: 8,
    paddingBottom: 12,
    marginBottom: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  bookViewLabel: {
    fontSize: 12,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
    includeFontPadding: false,
  },
  bookViewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bookViewPill: {
    flex: 1,
    alignSelf: 'stretch',
    minHeight: 40,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  sheetScroll: {
    flexGrow: 0,
  },
  sheetRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  sheetRowLast: {
    borderBottomWidth: 0,
  },
  sheetRowAction: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    gap: 12,
  },
  sheetRowLeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  sheetRowLabel: {
    fontSize: 15,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
  },
  sheetRowValue: {
    fontSize: 13,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
  },
  pinButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  progressContainer: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
