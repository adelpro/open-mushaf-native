import React from 'react';
import { Platform, useColorScheme } from 'react-native';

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
          justifyContent: 'center',
          flexDirection: 'column-reverse',
          height:
            Platform.OS === 'ios' ? 45 + insets.bottom : 65 + insets.bottom,
          paddingBottom: insets.bottom,
          borderWidth: 0.5,
        },
        tabBarLabelStyle: {
          fontFamily: 'Tajawal_400Regular',
          marginTop: 8,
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
