import { Pressable, View } from 'react-native';

import { ThemedText } from './ThemedText';
type Props = {
  description: string;
  currentLabel: string;
  allLabel: string;
  error: string;
  busy: boolean;
  onContinue: () => void;
  onCurrent: () => void;
  onAll: () => void;
  onCancel: () => void;
};
export function OfflineChoices(props: Props) {
  return (
    <View style={{ padding: 8 }}>
      <ThemedText>{props.description}</ThemedText>
      {props.error ? <ThemedText>{props.error}</ThemedText> : null}
      <Pressable onPress={props.onContinue} accessibilityRole="button">
        <ThemedText>متابعة القراءة عبر الإنترنت</ThemedText>
      </Pressable>
      {props.busy ? (
        <Pressable onPress={props.onCancel} accessibilityRole="button">
          <ThemedText>إلغاء التنزيل</ThemedText>
        </Pressable>
      ) : (
        <>
          <Pressable onPress={props.onCurrent} accessibilityRole="button">
            <ThemedText>{props.currentLabel}</ThemedText>
          </Pressable>
          <Pressable onPress={props.onAll} accessibilityRole="button">
            <ThemedText>{props.allLabel}</ThemedText>
          </Pressable>
        </>
      )}
    </View>
  );
}
