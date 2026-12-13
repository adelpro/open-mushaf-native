import { useEffect } from 'react';
import { Platform, useColorScheme } from 'react-native';

import {
  Amiri_400Regular,
  Amiri_700Bold,
  useFonts,
} from '@expo-google-fonts/amiri';
import {
  Tajawal_400Regular,
  Tajawal_500Medium,
  Tajawal_700Bold,
} from '@expo-google-fonts/tajawal';
import { Redirect, Stack } from 'expo-router';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from 'expo-router/react-navigation';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useAtomValue } from 'jotai/react';
import { HelmetProvider } from 'react-helmet-async';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ErrorBoundary, Notification, RtlStackHeader, Seo } from '@/components';
import { NotificationProvider } from '@/Context/NotificationProvider';
import { useDailyTrackerReset, useWirdReminderSync } from '@/hooks';
import { finishedTutorial } from '@/jotai/atoms';
import { configureOpenQuranDataSource } from '@/utils/mushafLayout';
import { setupNotificationChannel } from '@/utils/notifications';

configureOpenQuranDataSource();

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

// Add fade animation to splash screen
SplashScreen.setOptions({ fade: true, duration: 1000 });

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const finishedTutorialValue = useAtomValue(finishedTutorial);

  // Handle daily tracker reset on date change
  useDailyTrackerReset();

  // Keep conditional daily Wird notifications synchronized.
  useWirdReminderSync();

  const [fontLoaded, fontError] = useFonts({
    Amiri_400Regular,
    Amiri_700Bold,
    Tajawal_400Regular,
    Tajawal_500Medium,
    Tajawal_700Bold,
  });

  useEffect(() => {
    if (Platform.OS === 'web') {
      document.documentElement.setAttribute('dir', 'rtl');
      document.documentElement.setAttribute('lang', 'ar');
    }
  }, []);

  useEffect(() => {
    if (fontLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontError, fontLoaded]);

  // Initialize notification channel for Android
  useEffect(() => {
    if (Platform.OS !== 'web') {
      (async () => {
        try {
          await setupNotificationChannel();
        } catch (error) {
          console.error('Failed to set up notification channel:', error);
        }
      })();
    }
  }, []);

  if (!fontLoaded && !fontError) {
    return null;
  }

  return (
    <ErrorBoundary>
      <NotificationProvider>
        <HelmetProvider>
          <Seo />
          <GestureHandlerRootView
            style={{
              flex: 1,
              ...(Platform.OS === 'web' ? {} : { direction: 'rtl' as const }),
              backgroundColor:
                colorScheme === 'dark'
                  ? DarkTheme.colors.background
                  : DefaultTheme.colors.background,
            }}
          >
            <SafeAreaProvider>
              <StatusBar style="auto" />
              <ThemeProvider
                value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}
              >
                {!finishedTutorialValue && <Redirect href="/tutorial" />}
                <Stack
                  screenOptions={{
                    header: (props) => <RtlStackHeader {...props} />,
                    headerTitleStyle: { fontFamily: 'Tajawal_700Bold' },
                    contentStyle: {
                      maxWidth: 640,
                      alignSelf: 'center',
                      width: '100%',
                    },
                  }}
                >
                  <Stack.Screen
                    name="(tabs)"
                    options={{
                      headerShown: false,
                      title: 'الرئيسية',
                      contentStyle: {
                        maxWidth: '100%',
                        width: '100%',
                      },
                    }}
                  />
                  <Stack.Screen name="+not-found" />
                  <Stack.Screen
                    name="search"
                    options={{
                      title: 'بحث',
                      headerTitleStyle: {
                        fontFamily: 'Tajawal_400Regular',
                      },
                    }}
                  />
                  <Stack.Screen
                    name="navigation"
                    options={{
                      title: 'تنقل',
                    }}
                  />
                  <Stack.Screen
                    name="tutorial"
                    options={{
                      headerShown: !!finishedTutorialValue,
                      title: 'جولة تعليمية',
                    }}
                  />
                  <Stack.Screen name="featureDetails" />
                  <Stack.Screen
                    name="tracker"
                    options={{ headerShown: true, title: 'الورد اليومي' }}
                  />
                </Stack>
                <Notification />
              </ThemeProvider>
            </SafeAreaProvider>
          </GestureHandlerRootView>
        </HelmetProvider>
      </NotificationProvider>
    </ErrorBoundary>
  );
}
