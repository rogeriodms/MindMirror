import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { spacing } from '../../theme/spacing';
import { radii } from '../../theme/radii';
import { Card } from '../Card';
import { ThemedText } from '../ThemedText';

interface HomeGoalCardProps {
  goalText: string | null;
  goalStatusLabel?: string | null;
  title: string;
  emptyTitle: string;
  emptySubtitle: string;
  onStartMorning?: () => void;
}

export function HomeGoalCard({
  goalText,
  goalStatusLabel,
  title,
  emptyTitle,
  emptySubtitle,
  onStartMorning,
}: HomeGoalCardProps) {
  const { colors } = useTheme();

  if (!goalText) {
    return (
      <Pressable onPress={onStartMorning} disabled={!onStartMorning}>
        <Card style={[styles.empty, { borderColor: colors.border, borderStyle: 'dashed' }]}>
          <View style={styles.emptyRow}>
            <Ionicons name="flag-outline" size={22} color={colors.textMuted} />
            <View style={styles.emptyText}>
              <ThemedText variant="label">{emptyTitle}</ThemedText>
              <ThemedText variant="caption" muted>
                {emptySubtitle}
              </ThemedText>
            </View>
            {onStartMorning ? <Ionicons name="chevron-forward" size={18} color={colors.primary} /> : null}
          </View>
        </Card>
      </Pressable>
    );
  }

  return (
    <Card elevated>
      <View style={styles.header}>
        <Ionicons name="flag" size={20} color={colors.morning} />
        <ThemedText variant="subtitle">{title}</ThemedText>
      </View>
      <ThemedText variant="body">{goalText}</ThemedText>
      {goalStatusLabel ? (
        <View style={[styles.statusPill, { backgroundColor: colors.primarySoft }]}>
          <ThemedText variant="caption" style={{ color: colors.primary }}>
            {goalStatusLabel}
          </ThemedText>
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  statusPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
  },
  empty: { borderWidth: 1 },
  emptyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  emptyText: { flex: 1, gap: spacing.xs },
});
