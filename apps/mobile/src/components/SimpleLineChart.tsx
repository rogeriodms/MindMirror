import Svg, { Polyline, Line } from 'react-native-svg';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

interface DataPoint {
  date: string;
  value: number;
}

interface SimpleLineChartProps {
  data: DataPoint[];
  label: string;
  color?: string;
  height?: number;
}

export function SimpleLineChart({
  data,
  label,
  color = colors.primary,
  height = 120,
}: SimpleLineChartProps) {
  const width = 300;
  if (data.length < 2) {
    return (
      <View style={styles.empty}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.muted}>—</Text>
      </View>
    );
  }

  const values = data.map((d) => d.value);
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 10);
  const range = max - min || 1;

  const points = data
    .map((d, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((d.value - min) / range) * (height - 20) - 10;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <Svg width={width} height={height}>
        <Line x1={0} y1={height - 10} x2={width} y2={height - 10} stroke={colors.border} />
        <Polyline points={points} fill="none" stroke={color} strokeWidth={2} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  label: { color: colors.text, fontWeight: '600', fontSize: 14 },
  empty: { gap: spacing.xs },
  muted: { color: colors.textMuted },
});
