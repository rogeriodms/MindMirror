import { View, StyleSheet } from 'react-native';
import type { Ionicons } from '@expo/vector-icons';
import { Ionicons as Icon } from '@expo/vector-icons';
import { radii } from '../theme/radii';

interface IconBadgeProps {
  name: keyof typeof Ionicons.glyphMap;
  color: string;
  backgroundColor: string;
  size?: number;
}

export function IconBadge({ name, color, backgroundColor, size = 22 }: IconBadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <Icon name={name} size={size} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
