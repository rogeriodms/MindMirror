import { View, StyleSheet } from 'react-native';
import { spacing } from '../theme/spacing';
import { ThemedText } from './ThemedText';

interface EmptyStateProps {
  title: string;
  message?: string;
}

export function EmptyState({ title, message }: EmptyStateProps) {
  return (
    <View style={styles.wrap}>
      <ThemedText variant="subtitle">{title}</ThemedText>
      {message ? (
        <ThemedText variant="body" muted style={styles.message}>
          {message}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.sm },
  message: { textAlign: 'center' },
});
