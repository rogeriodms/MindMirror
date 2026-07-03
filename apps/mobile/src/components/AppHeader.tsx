import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { spacing } from '../theme/spacing';
import { ThemedText } from './ThemedText';

interface AppHeaderProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  headerRight?: React.ReactNode;
  style?: ViewStyle;
}

export function AppHeader({ title, showBack, onBack, headerRight, style }: AppHeaderProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.row, style]}>
      <View style={styles.side}>
        {showBack && onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
            hitSlop={8}
          >
            <Ionicons name="chevron-back" size={24} color={colors.primary} />
          </Pressable>
        ) : null}
      </View>
      <View style={styles.center}>
        {title ? (
          <ThemedText variant="title" numberOfLines={1} style={styles.title}>
            {title}
          </ThemedText>
        ) : null}
      </View>
      <View style={styles.side}>{headerRight ?? null}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    marginBottom: spacing.sm,
  },
  side: { width: 44, alignItems: 'flex-start', justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center' },
  backBtn: { padding: spacing.xs },
  title: { textAlign: 'center' },
});
