import React from 'react';
import { StyleSheet } from 'react-native';

import { Tabs } from 'expo-router';
import { useAtomValue } from 'jotai/react';
import {
  BookOpenIcon,
  DotsThreeOutlineIcon,
  ListBulletsIcon,
} from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/hooks';
import { bottomMenuState } from '@/jotai/atoms';

export default function TabLayout() {
  const { tintColor, backgroundColor, tabIconDefaultColor, hairlineColor } =
    useColors();
  const menuStateValue = useAtomValue<boolean>(bottomMenuState);
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={() => ({
        tabBarActiveTintColor: tintColor,
        tabBarInactiveTintColor: tabIconDefaultColor,
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: {
          display: menuStateValue ? 'flex' : 'none',
          backgroundColor,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: hairlineColor,
          height: 70 + insets.bottom,
          paddingTop: 4,
          paddingBottom: Math.max(insets.bottom, 4),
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
          flexShrink: 0,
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
