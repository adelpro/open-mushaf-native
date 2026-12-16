import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useAtom } from 'jotai/react';
import { CaretDownIcon, CaretUpIcon } from 'phosphor-react-native';

import datasetsMetadata from '@/assets/datasets-metadata.json';
import { ExternalLink, Seo, ThemedText, ThemedView } from '@/components';
import { useColors, useResponsiveLayout } from '@/hooks';
import { aboutExpandedSections } from '@/jotai/atoms';
import { ExternalLinkType } from '@/types';
import { getAppVersion, getBuildVersion } from '@/utils';

const FEATURES_LIST = [
  'عرض المصحف الشريف بروايات متعددة (حفص، ورش، وغيرها) عبر محرك open-quran-view.',
  'القراءة والتصفح والبحث والوصول إلى التفاسير دون اتصال بالإنترنت.',
  '12 كتاباً للتفسير والمعاني بما في ذلك تفسير كلمات القرآن.',
  'تلاوة صوتية متزامنة مع تتبع الآيات والكلمات عبر MP3Quran v4.',
  'بحث متقدم في القرآن الكريم بالجذر والصيغة والدلالة والتعابير النمطية.',
  'متابعة الورد اليومي وتذكيرات القراءة والعلامات المرجعية.',
];

interface AccordionSectionProps {
  title: string;
  expanded: boolean;
  onToggle: () => void;
  cardColor: string;
  hairlineColor: string;
  textColor: string;
  iconColor: string;
  children: React.ReactNode;
}

function AccordionSection({
  title,
  expanded,
  onToggle,
  cardColor,
  hairlineColor,
  textColor,
  iconColor,
  children,
}: AccordionSectionProps) {
  return (
    <ThemedView
      style={[
        styles.card,
        {
          backgroundColor: cardColor,
          borderColor: hairlineColor,
        },
      ]}
    >
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={title}
        style={({ pressed }) => [
          styles.accordionHeader,
          expanded && {
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: hairlineColor,
          },
          { opacity: pressed ? 0.72 : 1 },
        ]}
      >
        <ThemedText style={[styles.sectionTitle, { color: textColor }]}>
          {title}
        </ThemedText>
        {expanded ? (
          <CaretUpIcon size={20} color={iconColor} />
        ) : (
          <CaretDownIcon size={20} color={iconColor} />
        )}
      </Pressable>

      {expanded ? <View style={styles.accordionBody}>{children}</View> : null}
    </ThemedView>
  );
}

export default function AboutScreen() {
  const appVersion = getAppVersion();
  const buildVersion = getBuildVersion();
  const {
    backgroundColor,
    cardColor,
    textColor,
    iconColor,
    primaryColor,
    hairlineColor,
  } = useColors();
  const { contentMaxWidth } = useResponsiveLayout();

  const [expandedSections, setExpandedSections] = useAtom(
    aboutExpandedSections,
  );

  const isSourcesExpanded = expandedSections.sources ?? true;
  const isFeaturesExpanded = expandedSections.features ?? true;

  const toggleSection = (key: 'sources' | 'features') => {
    setExpandedSections((prev) => ({
      ...prev,
      [key]: !(prev[key] ?? true),
    }));
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor }]}
      contentContainerStyle={[
        styles.scrollContainer,
        { maxWidth: contentMaxWidth },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Seo
        title="المصحف المفتوح - حول التطبيق"
        description="معلومات عن تطبيق المصحف المفتوح - المصادر والميزات"
      />

      {/* App Info Card (Top, always visible) */}
      <ThemedView
        style={[
          styles.card,
          styles.infoCard,
          {
            backgroundColor: cardColor,
            borderColor: hairlineColor,
          },
        ]}
      >
        <ThemedText type="title" style={[styles.appName, { color: textColor }]}>
          المصحف المفتوح
        </ThemedText>
        <ThemedText style={[styles.appSubtitle, { color: iconColor }]}>
          تطبيق قرآني مفتوح المصدر للقراءة والتدبر والتلاوة دون تعقيد.
        </ThemedText>

        <View style={[styles.metaBlock, { borderTopColor: hairlineColor }]}>
          <View style={styles.metaRow}>
            <ThemedText style={[styles.metaLabel, { color: iconColor }]}>
              الإصدار
            </ThemedText>
            <ThemedText style={[styles.metaValue, { color: textColor }]}>
              {`${appVersion} (${buildVersion})`}
            </ThemedText>
          </View>

          <View style={styles.metaRow}>
            <ThemedText style={[styles.metaLabel, { color: iconColor }]}>
              الشيفرة المصدرية
            </ThemedText>
            <ExternalLink
              href="https://github.com/adelpro/open-mushaf-native"
              style={[styles.link, { color: primaryColor }]}
              accessible={true}
              accessibilityLabel="Open Mushaf Native repository"
              accessibilityHint="فتح الرابط إلى مستودع Open Mushaf Native"
            >
              adelpro/open-mushaf-native
            </ExternalLink>
          </View>
        </View>

        <ThemedText style={[styles.copyright, { color: iconColor }]}>
          © {new Date().getFullYear()} Open-Mushaf. جميع الحقوق محفوظة.
        </ThemedText>
      </ThemedView>

      {/* Collapsible Data Sources Section (Persisted, expanded by default) */}
      <AccordionSection
        title="المصادر والبيانات"
        expanded={isSourcesExpanded}
        onToggle={() => toggleSection('sources')}
        cardColor={cardColor}
        hairlineColor={hairlineColor}
        textColor={textColor}
        iconColor={iconColor}
      >
        <View style={styles.categoriesWrap}>
          {datasetsMetadata.categories.map((category) => (
            <View key={category.id} style={styles.categoryGroup}>
              <ThemedText
                style={[styles.categoryTitle, { color: primaryColor }]}
              >
                {category.title}
              </ThemedText>

              <View
                style={[styles.categoryItems, { borderColor: hairlineColor }]}
              >
                {category.items.map((item, idx) => {
                  const isLast = idx === category.items.length - 1;
                  const shortFile = item.file
                    ? item.file.split('/').pop()
                    : null;
                  const showFileSuffix =
                    shortFile &&
                    shortFile !== item.name &&
                    !item.name.includes(shortFile);

                  return (
                    <View
                      key={item.id}
                      style={[
                        styles.sourceRow,
                        !isLast && {
                          borderBottomWidth: StyleSheet.hairlineWidth,
                          borderBottomColor: hairlineColor,
                        },
                      ]}
                    >
                      <ThemedText
                        style={[styles.sourceName, { color: textColor }]}
                      >
                        {item.name}
                        {showFileSuffix ? (
                          <ThemedText
                            style={[styles.fileTag, { color: iconColor }]}
                          >
                            {` (${shortFile})`}
                          </ThemedText>
                        ) : null}
                      </ThemedText>

                      <View style={styles.sourceMetaRow}>
                        <ExternalLink
                          href={item.url as ExternalLinkType}
                          style={[styles.sourceLink, { color: primaryColor }]}
                          accessible={true}
                          accessibilityLabel={item.source}
                          accessibilityHint={`فتح المصدر ${item.source}`}
                        >
                          {item.source}
                        </ExternalLink>
                        <ThemedText
                          style={[styles.licenseText, { color: iconColor }]}
                        >
                          {` · ${item.license}`}
                        </ThemedText>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      </AccordionSection>

      {/* Collapsible Features Section (Persisted, expanded by default) */}
      <AccordionSection
        title="الميزات"
        expanded={isFeaturesExpanded}
        onToggle={() => toggleSection('features')}
        cardColor={cardColor}
        hairlineColor={hairlineColor}
        textColor={textColor}
        iconColor={iconColor}
      >
        <View style={styles.featuresList}>
          {FEATURES_LIST.map((feature, index) => (
            <View key={index} style={styles.featureItem} accessible={true}>
              <ThemedText style={[styles.bullet, { color: primaryColor }]}>
                •
              </ThemedText>
              <ThemedText style={[styles.featureText, { color: textColor }]}>
                {feature}
              </ThemedText>
            </View>
          ))}
        </View>
      </AccordionSection>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 16,
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  infoCard: {
    padding: 20,
    gap: 8,
  },
  appName: {
    fontSize: 22,
    lineHeight: 32,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
  },
  appSubtitle: {
    fontSize: 14,
    lineHeight: 22,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'left',
  },
  metaBlock: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  metaLabel: {
    fontSize: 13,
    fontFamily: 'Tajawal_500Medium',
  },
  metaValue: {
    fontSize: 13,
    fontFamily: 'Tajawal_700Bold',
  },
  link: {
    fontSize: 13,
    fontFamily: 'Tajawal_500Medium',
    textDecorationLine: 'underline',
  },
  copyright: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
    marginTop: 4,
    textAlign: 'left',
  },
  accordionHeader: {
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
  },
  accordionBody: {
    padding: 16,
  },
  categoriesWrap: {
    gap: 16,
  },
  categoryGroup: {
    gap: 8,
  },
  categoryTitle: {
    fontSize: 13,
    lineHeight: 20,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
  },
  categoryItems: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 10,
    overflow: 'hidden',
  },
  sourceRow: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
  },
  sourceName: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Tajawal_500Medium',
    textAlign: 'left',
  },
  fileTag: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
  },
  sourceMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  sourceLink: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Tajawal_500Medium',
    textDecorationLine: 'underline',
  },
  licenseText: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Tajawal_400Regular',
  },
  featuresList: {
    gap: 10,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bullet: {
    fontSize: 16,
    lineHeight: 22,
    fontFamily: 'Tajawal_700Bold',
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'left',
  },
});
