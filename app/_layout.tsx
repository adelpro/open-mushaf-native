import { useEffect } from 'react';
import { AppState, I18nManager, Platform, useColorScheme } from 'react-native';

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
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from '@react-navigation/native';
import { Redirect, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as Updates from 'expo-updates';
import { useAtomValue } from 'jotai';
import { HelmetProvider } from 'react-helmet-async';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ErrorBoundary, Notification, Seo } from '@/components';
import { NotificationProvider } from '@/Context/NotificationProvider';
import { useDailyTrackerReset, useWirdReminderSync } from '@/hooks';
import { finishedTutorial } from '@/jotai/atoms';
import { isRTL } from '@/utils';
import { rebuildCacheIndex } from '@/utils/downloads/cacheIndex';
import { setupNotificationChannel } from '@/utils/notifications';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

// Add fade animation to splash screen
SplashScreen.setOptions({ fade: true, duration: 1000 });

export default function RootLayout() {
  useEffect(() => {
    const refresh = () => {
      void rebuildCacheIndex().catch(() => {});
    };
    refresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    if (Platform.OS === 'web' && typeof window !== 'undefined')
      window.addEventListener('focus', refresh);
    return () => {
      subscription.remove();
      if (Platform.OS === 'web' && typeof window !== 'undefined')
        window.removeEventListener('focus', refresh);
    };
  }, []);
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
    async function applyRTL() {
      if (Platform.OS === 'web') {
        document.documentElement.setAttribute('dir', 'rtl');
        document.documentElement.setAttribute('lang', 'ar');
        I18nManager.allowRTL(true);
        I18nManager.forceRTL(true);
        return;
      }

      if (!isRTL) {
        I18nManager.allowRTL(true);
        I18nManager.forceRTL(true);

        console.info('Reloading app to apply RTL');
        await Updates.reloadAsync();
      }
    }

    applyRTL();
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

  function renderThemeProvider() {
    function renderStack() {
      return (
        <Stack
          screenOptions={{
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
            options={{ headerShown: false, title: 'الرئيسية' }}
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
      );
    }
    return (
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        {!finishedTutorialValue && <Redirect href="/tutorial" />}
        {renderStack()}
        <Notification />
      </ThemeProvider>
    );
  }

  function renderNotificationProvider() {
    function renderHelmetProvider() {
      function renderGestureHandlerRootView() {
        return (
          <GestureHandlerRootView
            style={{
              flex: 1,
              backgroundColor:
                colorScheme === 'dark'
                  ? DarkTheme.colors.background
                  : DefaultTheme.colors.background,
            }}
          >
            <SafeAreaProvider>
              <StatusBar style="auto" />
              {renderThemeProvider()}
            </SafeAreaProvider>
          </GestureHandlerRootView>
        );
      }
      return (
        <HelmetProvider>
          <Seo />
          {renderGestureHandlerRootView()}
        </HelmetProvider>
      );
    }
    return (
      <NotificationProvider>{renderHelmetProvider()}</NotificationProvider>
    );
  }
  return <ErrorBoundary>{renderNotificationProvider()}</ErrorBoundary>;
}
