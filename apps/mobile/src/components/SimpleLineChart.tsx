import Svg, { Polyline, Line } from 'react-native-svg';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../theme';
import { spacing } from '../theme/spacing';
import { ThemedText } from './ThemedText';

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

export function SimpleLineChart({ data, label, color, height = 120 }: SimpleLineChartProps) {
  const { colors } = useTheme();
  const lineColor = color ?? colors.primary;
  const width = 300;

  if (data.length < 2) {
    return (
      <View style={styles.empty}>
        <ThemedText variant="label">{label}</ThemedText>
        <ThemedText variant="body" muted>
          —
        </ThemedText>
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
      <ThemedText variant="label">{label}</ThemedText>
      <Svg width={width} height={height}>
        <Line x1={0} y1={height - 10} x2={width} y2={height - 10} stroke={colors.border} />
        <Polyline points={points} fill="none" stroke={lineColor} strokeWidth={2} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  empty: { gap: spacing.xs },
});
