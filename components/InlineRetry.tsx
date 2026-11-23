import { Pressable } from 'react-native';

import { ThemedText } from './ThemedText';
export function InlineRetry({
  retry,
  error,
}: {
  retry: () => void;
  error: string | null;
}) {
  return (
    <>
      <ThemedText type="defaultSemiBold">{error}</ThemedText>
      <Pressable onPress={retry} accessibilityRole="button">
        <ThemedText>إعادة المحاولة</ThemedText>
      </Pressable>
    </>
  );
}
