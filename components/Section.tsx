import React from 'react';
import { View } from 'react-native';
import { Text } from '@components/nativewindui/Text';
import { useColorScheme } from '~/lib/useColorScheme';

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const { colors } = useColorScheme();
  return (
    <View style={{ padding: 16, borderBottomWidth: 1, borderColor: colors.grey6 }}>
      <Text className="font-semibold" style={{ color: colors.foreground }}>{title}</Text>
      <View style={{ marginTop: 10, gap: 10 }}>{children}</View>
    </View>
  );
}




