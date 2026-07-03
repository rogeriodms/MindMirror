import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

interface ScaleSliderProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
}

export function ScaleSlider({ label, value, onChange }: ScaleSliderProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}/10</Text>
      </View>
      <View style={styles.row}>
        {Array.from({ length: 11 }, (_, i) => (
          <Text
            key={i}
            onPress={() => onChange(i)}
            style={[styles.dot, i <= value && styles.dotActive, i === value && styles.dotSelected]}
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
  label: { color: colors.text, fontSize: 15 },
  value: { color: colors.primary, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  dot: {
    color: colors.textMuted,
    fontSize: 14,
    padding: 4,
    minWidth: 24,
    textAlign: 'center',
  },
  dotActive: { color: colors.primaryMuted },
  dotSelected: { color: colors.primary, fontWeight: '700', fontSize: 16 },
});
