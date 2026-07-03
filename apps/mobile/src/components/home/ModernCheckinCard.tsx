import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, cardShadow } from '../../theme';
import { spacing } from '../../theme/spacing';
import { radii } from '../../theme/radii';
import { ThemedText } from '../ThemedText';
import { IconBadge } from '../IconBadge';

export type CheckinPeriod = 'morning' | 'evening';

interface ModernCheckinCardProps {
  period: CheckinPeriod;
  title: string;
  done: boolean;
  doneLabel: string;
  pendingLabel: string;
  actionLabel: string;
  onPress: () => void;
}

export function ModernCheckinCard({
  period,
  title,
  done,
  doneLabel,
  pendingLabel,
  actionLabel,
  onPress,
}: ModernCheckinCardProps) {
  const { colors } = useTheme();
  const isMorning = period === 'morning';
  const accent = isMorning ? colors.morning : colors.evening;
  const softBg = isMorning ? colors.morningSoft : colors.eveningSoft;
  const icon = isMorning ? 'sunny-outline' : 'moon-outline';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        cardShadow(),
        {
          backgroundColor: colors.surfaceElevated,
          borderColor: done ? colors.success : colors.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <View style={styles.top}>
        <IconBadge name={icon} color={accent} backgroundColor={softBg} />
        <View style={styles.meta}>
          <ThemedText variant="subtitle">{title}</ThemedText>
          <View style={[styles.statusPill, { backgroundColor: done ? `${colors.success}22` : colors.border }]}>
            <ThemedText variant="caption" style={{ color: done ? colors.success : colors.textMuted }}>
              {done ? doneLabel : pendingLabel}
            </ThemedText>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </View>
      <ThemedText variant="label" style={{ color: accent }}>
        {actionLabel}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  meta: { flex: 1, gap: spacing.xs },
  statusPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.full,
  },
});
