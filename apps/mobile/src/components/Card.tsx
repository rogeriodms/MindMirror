import { View, StyleSheet, type ViewProps } from 'react-native';
import { useTheme, cardShadow } from '../theme';
import { spacing } from '../theme/spacing';
import { radii } from '../theme/radii';

interface CardProps extends ViewProps {
  elevated?: boolean;
  children: React.ReactNode;
}

export function Card({ elevated, children, style, ...rest }: CardProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.card,
        cardShadow(elevated),
        { backgroundColor: elevated ? colors.surfaceElevated : colors.surface, borderColor: colors.border },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    gap: spacing.sm,
  },
});
