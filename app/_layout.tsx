import { useEffect, useMemo } from 'react';
import { Appearance, LogBox, Platform } from 'react-native';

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
import {
  useAppColorScheme,
  useColors,
  useDailyTrackerReset,
  useResponsiveLayout,
  useWidgetSync,
  useWirdReminderSync,
} from '@/hooks';
import { appColorScheme, finishedTutorial } from '@/jotai/atoms';
import { configureOpenQuranDataSource } from '@/utils/mushafLayout';
import { setupNotificationChannel } from '@/utils/notifications';

configureOpenQuranDataSource();

// Third-party dependency (@gorhom/bottom-sheet) passes dependency arrays to
// Reanimated hooks, which triggers a noisy dev-only warning on native in Reanimated 4.
LogBox.ignoreLogs(['[Reanimated] Dependencies should only be used on the web']);

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

// Add fade animation to splash screen
SplashScreen.setOptions({ fade: true, duration: 1000 });

export default function RootLayout() {
  const colorScheme = useAppColorScheme();
  const finishedTutorialValue = useAtomValue(finishedTutorial);
  const colorSchemeSetting = useAtomValue(appColorScheme);
  const colors = useColors();
  const { contentMaxWidth } = useResponsiveLayout();

  // In-app light/dark/system override: feeds RN's Appearance so every
  // `useColorScheme()` consumer (and the palette resolver) follows the setting.
  useEffect(() => {
    if (Platform.OS === 'web') return;
    Appearance.setColorScheme(
      colorSchemeSetting === 'system' ? 'auto' : colorSchemeSetting,
    );
  }, [colorSchemeSetting]);

  const baseNavTheme = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
  const {
    backgroundColor: paletteBackground,
    cardColor: paletteCard,
    textColor: paletteText,
    primaryColor: palettePrimary,
    hairlineColor: paletteHairline,
  } = colors;
  const navigationTheme = useMemo(
    () => ({
      ...baseNavTheme,
      colors: {
        ...baseNavTheme.colors,
        background: paletteBackground,
        card: paletteCard,
        text: paletteText,
        primary: palettePrimary,
        border: paletteHairline,
      },
    }),
    [
      baseNavTheme,
      paletteBackground,
      paletteCard,
      paletteText,
      palettePrimary,
      paletteHairline,
    ],
  );

  // Web has no Appearance.setColorScheme override: reflect the resolved scheme
  // on the document so UA controls (scrollbars, inputs) and the page canvas
  // follow the in-app setting, not only the OS media query.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.documentElement.style.colorScheme = colorScheme;
    document.body.style.backgroundColor = paletteBackground;
  }, [colorScheme, paletteBackground]);

  // Handle daily tracker reset on date change
  useDailyTrackerReset();

  // Keep conditional daily Wird notifications synchronized.
  useWirdReminderSync();

  // Keep home-screen widgets and the live lock layer synchronized.
  useWidgetSync();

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
              backgroundColor: paletteBackground,
            }}
          >
            <SafeAreaProvider>
              <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
              <ThemeProvider value={navigationTheme}>
                {!finishedTutorialValue && <Redirect href="/tutorial" />}
                <Stack
                  screenOptions={{
                    header: (props) => <RtlStackHeader {...props} />,
                    headerTitleStyle: { fontFamily: 'Tajawal_700Bold' },
                    contentStyle: {
                      maxWidth: contentMaxWidth,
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
                      headerShown: false,
                      title: 'جولة المزايا',
                      contentStyle: {
                        maxWidth: '100%',
                        width: '100%',
                      },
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
