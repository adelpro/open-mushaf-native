import React from 'react';
import { Platform, StyleSheet, useColorScheme } from 'react-native';

import { Tabs } from 'expo-router';
import { useAtomValue } from 'jotai/react';
import {
  BookOpenIcon,
  DotsThreeOutlineIcon,
  ListBulletsIcon,
} from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/Colors';
import { bottomMenuState } from '@/jotai/atoms';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const menuStateValue = useAtomValue<boolean>(bottomMenuState);
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={() => ({
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: {
          display: menuStateValue ? 'flex' : 'none',
          backgroundColor: Colors[colorScheme ?? 'light'].background,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colorScheme === 'dark' ? '#2A2A2A' : '#E6E1D6',
          height: (Platform.OS === 'ios' ? 54 : 62) + insets.bottom,
          paddingTop: 6,
          paddingBottom: Math.max(insets.bottom, 6),
        },
        tabBarItemStyle: {
          justifyContent: 'center',
          alignItems: 'center',
        },
        tabBarLabelStyle: {
          fontFamily: 'Tajawal_500Medium',
          fontSize: 12,
          includeFontPadding: false,
          marginTop: 2,
        },
        tabBarIconStyle: {},
        headerShown: false,
      })}
    >
      <Tabs.Screen
        name="lists"
        options={{
          title: 'الفهرس',
          tabBarIcon: ({ color, focused }) => (
            <ListBulletsIcon
              size={24}
              weight={focused ? 'bold' : 'regular'}
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: 'المصحف',
          tabBarIcon: ({ color, focused }) => (
            <BookOpenIcon
              size={24}
              weight={focused ? 'fill' : 'regular'}
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="(more)"
        options={{
          title: 'المزيد',
          tabBarIcon: ({ color, focused }) => (
            <DotsThreeOutlineIcon
              size={24}
              weight={focused ? 'fill' : 'regular'}
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
    </Tabs>
  );
}
