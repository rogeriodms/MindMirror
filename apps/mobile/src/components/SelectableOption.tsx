import { Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../theme';
import { spacing } from '../theme/spacing';
import { radii } from '../theme/radii';
import { ThemedText } from './ThemedText';

interface SelectableOptionProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
}

export function SelectableOption({ label, selected, onPress }: SelectableOptionProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.option,
        {
          backgroundColor: colors.surface,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}
    >
      <ThemedText variant="body">{label}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  option: {
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
  },
});
