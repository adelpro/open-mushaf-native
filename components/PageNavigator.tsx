import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';

import { CheckIcon, PencilSimpleIcon } from 'phosphor-react-native';

import { useColors, useResponsiveLayout } from '@/hooks';
import { getPaginationRange, isCompactView } from '@/utils/dimensionsUtils';

import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

/**
 * Props for the PageNavigator component.
 */
interface PageNavigatorProps {
  /** The currently active page number. */
  currentPage: number;
  /** The maximum possible page index. */
  totalPages: number;
  /** Callback emitted when the user selects or inputs a new page. */
  onPageChange: (page: number) => void;
  /** Primary theme color used for indicators and borders. */
  primaryColor: string;
  /** Secondary theme color mapped to navigational icons. */
  iconColor: string;
}

/**
 * A horizontal pagination control component for traversing the Mushaf pages.
 * Adaptively renders a scrolling number slider on larger layouts or a compact
 * tap-to-edit indicator on tighter layouts.
 *
 * @param props - Configuration properties defined in `PageNavigatorProps`.
 * @returns A bounded pagination view element.
 */
export function PageNavigator({
  currentPage,
  totalPages,
  onPageChange,
  primaryColor,
}: PageNavigatorProps) {
  const { width } = useWindowDimensions();
  const range = getPaginationRange(width);
  const isCompact = isCompactView(width);

  const { cardColor, onPrimaryColor } = useColors();
  const { contentMaxWidth } = useResponsiveLayout();

  const [inputValue, setInputValue] = useState(currentPage.toString());
  const [showInput, setShowInput] = useState(false);

  // Pagination logic: iterate all pages, show page 1, last page, and pages around currentPage.
  // Insert ellipsis only once in gaps (and avoid ellipsis adjacent to 1 or last page).
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - range && i <= currentPage + range)
      ) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...');
      }
    }
    return pages;
  };

  const handlePageNumberPress = (page: number | string) => {
    if (typeof page === 'number') {
      onPageChange(page);
    }
  };

  const handleInputChange = (text: string) => {
    const numericValue = text.replace(/[^0-9]/g, '');
    setInputValue(numericValue);
  };

  const handleInputSubmit = () => {
    const pageNumber = parseInt(inputValue, 10);
    if (!isNaN(pageNumber) && pageNumber >= 1 && pageNumber <= totalPages) {
      onPageChange(pageNumber);
    } else {
      setInputValue(currentPage.toString());
    }
    setShowInput(false);
  };

  const toggleInput = () => {
    setShowInput(!showInput);
    setInputValue(currentPage.toString());
  };

  return (
    <ThemedView style={[styles.container, { maxWidth: contentMaxWidth }]}>
      {/* Navigation row with page selection/input */}
      <ThemedView style={styles.navRow}>
        {showInput ? (
          <ThemedView style={[styles.inputContainer, { flex: 1 }]}>
            <TextInput
              style={[
                styles.pageInput,
                { color: primaryColor, borderColor: primaryColor },
                width < 600 && { minWidth: 40, paddingHorizontal: 2 },
              ]}
              value={inputValue}
              onChangeText={handleInputChange}
              keyboardType="numeric"
              maxLength={4}
              autoFocus
              onBlur={handleInputSubmit}
              onSubmitEditing={handleInputSubmit}
              accessibilityLabel="أدخل رقم الصفحة"
            />
            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleInputSubmit}
              accessibilityLabel="تأكيد رقم الصفحة"
              accessibilityHint="اضغط للانتقال إلى رقم الصفحة المدخل"
              accessibilityRole="button"
            >
              <CheckIcon size={18} weight="bold" color={primaryColor} />
            </TouchableOpacity>
          </ThemedView>
        ) : (
          <>
            {!isCompact ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={[
                  styles.pageNumbersContainer,
                  { flexGrow: 1 },
                ]}
              >
                {getPageNumbers().map((page, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.pageNumber,
                      { backgroundColor: cardColor },
                      page === currentPage && styles.currentPageNumber,
                      page === currentPage && { backgroundColor: primaryColor },
                      page === '...' && styles.ellipsis,
                    ]}
                    onPress={() => handlePageNumberPress(page)}
                    disabled={page === '...'}
                    accessibilityLabel={
                      page === '...' ? 'المزيد من الصفحات' : `صفحة ${page}`
                    }
                    accessibilityHint={
                      page === '...'
                        ? undefined
                        : `اضغط للانتقال إلى صفحة ${page}`
                    }
                    accessibilityRole="button"
                    accessibilityState={{ selected: page === currentPage }}
                  >
                    <ThemedText
                      style={[
                        styles.pageNumberText,
                        page === currentPage && styles.currentPageNumberText,
                        page === currentPage && { color: onPrimaryColor },
                      ]}
                    >
                      {page}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            ) : (
              <ThemedView style={styles.compactContainer}>
                <TouchableOpacity
                  style={[
                    styles.compactPageIndicator,
                    { borderColor: primaryColor },
                  ]}
                  onPress={toggleInput}
                  accessibilityLabel={`الصفحة الحالية ${currentPage}`}
                  accessibilityHint="اضغط لإدخال رقم صفحة للانتقال إليها"
                  accessibilityRole="button"
                >
                  <ThemedText
                    style={[styles.compactPageText, { color: primaryColor }]}
                  >
                    {currentPage}
                  </ThemedText>
                </TouchableOpacity>
              </ThemedView>
            )}
          </>
        )}
      </ThemedView>

      {!showInput && (
        <ThemedView style={styles.editContainer}>
          <TouchableOpacity
            style={styles.goToPageButton}
            onPress={toggleInput}
            accessibilityRole="button"
            accessibilityLabel="الانتقال إلى صفحة محددة"
          >
            <PencilSimpleIcon size={isCompact ? 18 : 16} color={primaryColor} />
          </TouchableOpacity>
        </ThemedView>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    alignSelf: 'center',
    // Increased vertical padding for more spacing
    paddingVertical: 15,
    width: '95%',
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    // Center content now that arrows are removed
    justifyContent: 'center',
    width: '100%',
    marginBottom: 5, // Add some space between page numbers and edit icon
  },
  // Removed navIcon style as it's no longer used

  pageNumbersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  pageNumber: {
    minWidth: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
    paddingHorizontal: 8,
  },
  pageNumberText: {
    fontSize: 14,
    fontFamily: 'Tajawal_500Medium',
  },

  currentPageNumber: {
    minWidth: 48,
    height: 48,
    borderRadius: 24,
  },
  currentPageNumberText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '500', // Added for better emphasis
  },
  ellipsis: {
    backgroundColor: 'transparent',
    minWidth: 20,
  },
  editContainer: {
    // Reduced top margin as container padding increased
    marginTop: 5,
    alignItems: 'center',
  },
  goToPageButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '80%',
  },
  pageInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minWidth: 64,
    minHeight: 44,
    textAlign: 'center',
    fontSize: 14,
  },
  submitButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    marginLeft: 4,
  },
  compactContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
  },
  compactPageIndicator: {
    minWidth: 56,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  compactPageText: {
    fontSize: 16,
    fontFamily: 'Tajawal_500Medium',
    fontWeight: '500',
  },
});
