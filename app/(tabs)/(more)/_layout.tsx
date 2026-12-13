import { Stack } from 'expo-router';

import { RtlStackHeader } from '@/components';

export const unstable_settings = {
  anchor: 'index',
};

export default function MoreLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        header: (props) => <RtlStackHeader {...props} />,
        headerTitleStyle: {
          fontFamily: 'Tajawal_400Regular',
        },
      }}
    >
      <Stack.Screen
        name="index"
        options={{ headerShown: false, title: 'المزيد' }}
      />
      <Stack.Screen
        name="privacy"
        options={{ headerShown: true, title: 'الخصوصية' }}
      />
      <Stack.Screen
        name="terms"
        options={{ headerShown: true, title: 'شروط الاستخدام' }}
      />
      <Stack.Screen
        name="settings"
        options={{ headerShown: true, title: 'الاعدادات' }}
      />
      <Stack.Screen
        name="contact"
        options={{ headerShown: true, title: 'تواصل معنا' }}
      />
      <Stack.Screen
        name="about"
        options={{ headerShown: true, title: 'حول' }}
      />
      <Stack.Screen
        name="reminders"
        options={{ headerShown: true, title: 'التذكيرات' }}
      />
      <Stack.Screen
        name="downloads"
        options={{ headerShown: true, title: 'التنزيلات' }}
      />
    </Stack>
  );
}
