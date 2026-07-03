import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme, cardShadow } from '../theme';
import { spacing } from '../theme/spacing';
import { radii } from '../theme/radii';
import { ThemedText } from './ThemedText';

interface CheckinCardProps {
  title: string;
  done: boolean;
  doneLabel: string;
  pendingLabel: string;
  onPress: () => void;
  accent?: string;
}

export function CheckinCard({
  title,
  done,
  doneLabel,
  pendingLabel,
  onPress,
  accent,
}: CheckinCardProps) {
  const { colors } = useTheme();
  const accentColor = accent ?? colors.primary;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        cardShadow(),
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <View style={[styles.accent, { backgroundColor: accentColor }]} />
      <View style={styles.content}>
        <ThemedText variant="subtitle">{title}</ThemedText>
        <ThemedText variant="caption" style={{ color: done ? colors.success : colors.textMuted }}>
          {done ? doneLabel : pendingLabel}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: radii.lg,
    overflow: 'hidden',
    borderWidth: 1,
  },
  accent: { width: 4 },
  content: { flex: 1, padding: spacing.md, gap: spacing.xs },
});
