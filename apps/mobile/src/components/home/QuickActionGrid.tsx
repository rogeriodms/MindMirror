import { Pressable, StyleSheet, View } from 'react-native';
import type { Ionicons } from '@expo/vector-icons';
import { useTheme, cardShadow } from '../../theme';
import { spacing } from '../../theme/spacing';
import { radii } from '../../theme/radii';
import { ThemedText } from '../ThemedText';
import { IconBadge } from '../IconBadge';

export interface QuickActionItem {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  iconColor: string;
  iconBg: string;
  onPress: () => void;
}

interface QuickActionGridProps {
  title: string;
  actions: QuickActionItem[];
}

export function QuickActionGrid({ title, actions }: QuickActionGridProps) {
  return (
    <View style={styles.wrap}>
      <ThemedText variant="subtitle">{title}</ThemedText>
      <View style={styles.grid}>
        {actions.map((action) => (
          <QuickActionTile key={action.id} {...action} />
        ))}
      </View>
    </View>
  );
}

function QuickActionTile({ icon, title, subtitle, iconColor, iconBg, onPress }: QuickActionItem) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        cardShadow(),
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <IconBadge name={icon} color={iconColor} backgroundColor={iconBg} size={20} />
      <ThemedText variant="label" numberOfLines={1}>
        {title}
      </ThemedText>
      <ThemedText variant="small" muted numberOfLines={2}>
        {subtitle}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    width: '48%',
    flexGrow: 1,
    minWidth: '46%',
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.xs,
  },
});
