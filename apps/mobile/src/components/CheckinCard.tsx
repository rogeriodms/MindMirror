import { Pressable, Text, StyleSheet, View } from 'react-native';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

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
  accent = colors.primary,
}: CheckinCardProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={[styles.accent, { backgroundColor: accent }]} />
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        <Text style={[styles.status, done ? styles.done : styles.pending]}>
          {done ? doneLabel : pendingLabel}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.9 },
  accent: { width: 4 },
  content: { flex: 1, padding: spacing.md, gap: spacing.xs },
  title: { color: colors.text, fontSize: 17, fontWeight: '600' },
  status: { fontSize: 14 },
  done: { color: colors.success },
  pending: { color: colors.textMuted },
});
