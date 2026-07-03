import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, cardShadow } from '../../theme';
import { spacing } from '../../theme/spacing';
import { radii } from '../../theme/radii';
import { Card } from '../Card';
import { ThemedText } from '../ThemedText';
import { IconBadge } from '../IconBadge';

interface HomeHeroCardProps {
  greeting: string;
  dateLabel: string;
  streakLabel: string;
}

export function HomeHeroCard({ greeting, dateLabel, streakLabel }: HomeHeroCardProps) {
  const { colors } = useTheme();

  return (
    <Card elevated style={[styles.hero, cardShadow(true), { borderColor: colors.border }]}>
      <View style={[styles.glowMorning, { backgroundColor: colors.morningSoft }]} />
      <View style={[styles.glowEvening, { backgroundColor: colors.eveningSoft }]} />
      <View style={styles.content}>
        <ThemedText variant="body" muted>
          {greeting}
        </ThemedText>
        <ThemedText variant="display" style={styles.date}>
          {dateLabel}
        </ThemedText>
        <View style={[styles.streakBadge, { backgroundColor: colors.primarySoft }]}>
          <Ionicons name="flame-outline" size={16} color={colors.primary} />
          <ThemedText variant="label" style={{ color: colors.primary }}>
            {streakLabel}
          </ThemedText>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  hero: { overflow: 'hidden', position: 'relative', paddingVertical: spacing.lg },
  glowMorning: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    top: -30,
    right: -20,
    opacity: 0.9,
  },
  glowEvening: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    bottom: -40,
    left: -20,
    opacity: 0.8,
  },
  content: { gap: spacing.sm, zIndex: 1 },
  date: { textTransform: 'capitalize' },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    marginTop: spacing.xs,
  },
});
