import React from 'react';
import { Pressable, Text, ViewStyle } from 'react-native';
import { useColorScheme } from '~/lib/useColorScheme';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  style?: ViewStyle | ViewStyle[];
};

export function Chip({ label, selected = false, onPress, style }: ChipProps) {
  const { colors } = useColorScheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        {
          paddingVertical: 8,
          paddingHorizontal: 12,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: colors.grey6,
          backgroundColor: selected ? colors.primary : colors.card,
        },
        style,
      ]}
    >
      <Text style={{ color: selected ? '#fff' : colors.foreground, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}




