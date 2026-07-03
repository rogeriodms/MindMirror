import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme';
import { spacing } from '../theme/spacing';
import { ThemedText } from './ThemedText';

interface ScaleSliderProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
}

export function ScaleSlider({ label, value, onChange }: ScaleSliderProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <ThemedText variant="label">{label}</ThemedText>
        <ThemedText variant="label" style={{ color: colors.primary }}>
          {value}/10
        </ThemedText>
      </View>
      <View style={styles.row}>
        {Array.from({ length: 11 }, (_, i) => (
          <Text
            key={i}
            onPress={() => onChange(i)}
            style={[
              styles.dot,
              { color: colors.textMuted },
              i <= value && { color: colors.primaryMuted },
              i === value && { color: colors.primary, fontWeight: '700', fontSize: 16 },
            ]}
          >
            {i === 0 || i === 5 || i === 10 ? String(i) : '·'}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  dot: { fontSize: 14, padding: 4, minWidth: 24, textAlign: 'center' },
});
