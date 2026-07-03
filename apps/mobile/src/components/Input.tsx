import { TextInput, StyleSheet, type TextInputProps } from 'react-native';
import { useTheme } from '../theme';
import { spacing } from '../theme/spacing';
import { radii } from '../theme/radii';

interface InputProps extends TextInputProps {
  multiline?: boolean;
}

export function Input({ multiline, style, ...rest }: InputProps) {
  const { colors } = useTheme();
  return (
    <TextInput
      multiline={multiline}
      placeholderTextColor={colors.textMuted}
      style={[
        styles.input,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          color: colors.text,
          minHeight: multiline ? 120 : 48,
        },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    borderRadius: radii.md,
    padding: spacing.md,
    borderWidth: 1,
    fontSize: 16,
    lineHeight: 24,
  },
});
