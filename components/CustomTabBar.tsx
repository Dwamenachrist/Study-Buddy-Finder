import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '~/lib/useColorScheme';

type TabConfig = {
  key: string;
  name: string;
  label: string;
  icon: string;
  center?: boolean;
};

export default function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const { colors, colorScheme } = useColorScheme();

  const TABS: TabConfig[] = [
    { key: 'home', name: 'home', label: 'Home', icon: 'home-outline' },
    { key: 'matches', name: 'matches', label: 'Matches', icon: 'search-outline' },
    { key: 'groups', name: 'groups', label: 'Groups', icon: 'people-outline', center: true },
    { key: 'chat', name: 'chat', label: 'Chat', icon: 'chatbubble-ellipses-outline' },
    { key: 'profile', name: 'profile', label: 'Profile', icon: 'person-outline' },
  ];

  const isActive = (routeName: string) => {
    const current = state.routes[state.index]?.name;
    return current === routeName;
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          shadowColor: '#000',
          borderColor: colorScheme === 'dark' ? '#2c2c2e' : '#e5e7eb',
        },
      ]}
    >
      {TABS.map((tab) => {
        const active = isActive(tab.name);
        const tint = active ? colors.primary : colors.grey;
        const isCenter = !!tab.center;
        return (
          <TouchableOpacity
            key={tab.key}
            onPress={() => navigation.navigate(tab.name as never)}
            style={[
              styles.tab, 
              isCenter && {
                ...styles.centerTab,
                backgroundColor: colors.primary,
                shadowColor: colors.primary,
              }
            ]}
            accessibilityRole="button"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: active }}
          >
            <Ionicons name={tab.icon as any} color={isCenter ? '#fff' : tint} size={isCenter ? 28 : 22} />
            {!isCenter && (
              <Text style={[styles.label, { color: tint }]}>{tab.label}</Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: Platform.OS === 'ios' ? 0 : 1,
    borderRadius: 24,
    margin: 12,
    marginBottom: Platform.OS === 'ios' ? 24 : 12,
    padding: 8,
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  centerTab: {
    backgroundColor: '#007bfe',
    borderRadius: 32,
    width: 64,
    height: 64,
    marginTop: -24,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#007bfe',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  label: {
    fontSize: 11,
    marginTop: 4,
    fontWeight: '600',
  },
});


