import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../theme';
import { spacing } from '../../theme/spacing';
import { Card } from '../Card';
import { ThemedText } from '../ThemedText';
import { ProgressBar } from '../ProgressBar';

interface DailyProgressCardProps {
  morningDone: boolean;
  eveningDone: boolean;
  progressLabel: string;
  message: string;
}

export function DailyProgressCard({
  morningDone,
  eveningDone,
  progressLabel,
  message,
}: DailyProgressCardProps) {
  const { colors } = useTheme();
  const completed = (morningDone ? 1 : 0) + (eveningDone ? 1 : 0);
  const progress = completed / 2;

  return (
    <Card>
      <View style={styles.row}>
        <ThemedText variant="subtitle">{progressLabel}</ThemedText>
        <ThemedText variant="label" style={{ color: colors.primary }}>
          {completed}/2
        </ThemedText>
      </View>
      <ProgressBar progress={progress} />
      <ThemedText variant="caption" muted>
        {message}
      </ThemedText>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
