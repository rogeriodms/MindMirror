import { View, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme';
import { spacing } from '../theme/spacing';
import { Button } from './Button';
import { ThemedText } from './ThemedText';

interface WizardStepsProps {
  step: number;
  totalSteps: number;
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  children: React.ReactNode;
}

export function WizardSteps({
  step,
  totalSteps,
  onBack,
  onNext,
  nextLabel,
  nextDisabled,
  children,
}: WizardStepsProps) {
  const { t } = useTranslation('common');
  const { colors } = useTheme();

  return (
    <View style={styles.wrap}>
      <View style={styles.dots}>
        {Array.from({ length: totalSteps }, (_, i) => (
          <View
            key={i}
            style={[styles.dot, { backgroundColor: i <= step ? colors.primary : colors.border }]}
          />
        ))}
      </View>
      <ThemedText variant="caption" muted style={styles.progress}>
        {t('stepOf', { current: step + 1, total: totalSteps })}
      </ThemedText>
      <View style={styles.body}>{children}</View>
      <View style={styles.actions}>
        {step > 0 && onBack ? (
          <ThemedText variant="label" style={{ color: colors.primary, minWidth: 80 }} onPress={onBack}>
            {t('back')}
          </ThemedText>
        ) : (
          <View style={{ minWidth: 80 }} />
        )}
        {onNext ? (
          <Button title={nextLabel ?? t('next')} onPress={onNext} disabled={nextDisabled} style={styles.nextBtn} />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: spacing.md },
  dots: { flexDirection: 'row', gap: spacing.xs, justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  progress: { textAlign: 'center' },
  body: { flex: 1, gap: spacing.md },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  nextBtn: { flex: 1 },
});
