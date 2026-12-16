import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';

import { ContactForm, Seo, ThemedView } from '@/components';
import { useResponsiveLayout } from '@/hooks';

export default function Contact() {
  const { contentMaxWidth } = useResponsiveLayout();
  return (
    <ThemedView style={[styles.container, { maxWidth: contentMaxWidth }]}>
      <Seo
        title="المصحف المفتوح - تواصل بنا"
        description="تواصل معنا عبر نموذج الاتصال للاستفسارات والاقتراحات"
      />
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ContactForm />
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    width: '100%',
    margin: 2,
  },
  keyboardAvoid: {
    flex: 1,
    width: '100%',
  },
});
