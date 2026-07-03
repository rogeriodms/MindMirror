import { Text, StyleSheet, type TextProps, type TextStyle } from 'react-native';
import { useTheme, typography, type TypographyVariant } from '../theme';

interface ThemedTextProps extends TextProps {
  variant?: TypographyVariant;
  muted?: boolean;
  style?: TextStyle;
}

export function ThemedText({ variant = 'body', muted, style, ...rest }: ThemedTextProps) {
  const { colors } = useTheme();
  return (
    <Text
      style={[typography[variant], { color: muted ? colors.textMuted : colors.text }, style]}
      {...rest}
    />
  );
}
