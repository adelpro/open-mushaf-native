import { useCallback } from 'react';

/**
 * Placeholder widget update hook until Phase 5 replaces legacy
 * `react-native-android-widget` with `expo-widgets`.
 */
export const useUpdateAndroidWidget = () => {
  const updateAndroidWidget = useCallback(async () => undefined, []);

  return { updateAndroidWidget };
};
