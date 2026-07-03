import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { Button } from './Button';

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

  return (
    <View style={styles.wrap}>
      <View style={styles.dots}>
        {Array.from({ length: totalSteps }, (_, i) => (
          <View key={i} style={[styles.dot, i <= step && styles.dotActive]} />
        ))}
      </View>
      <Text style={styles.progress}>
        {t('stepOf', { current: step + 1, total: totalSteps })}
      </Text>
      <View style={styles.body}>{children}</View>
      <View style={styles.actions}>
        {step > 0 && onBack ? (
          <Pressable onPress={onBack} style={styles.backBtn}>
            <Text style={styles.backText}>{t('back')}</Text>
          </Pressable>
        ) : (
          <View style={styles.backBtn} />
        )}
        {onNext ? (
          <Button
            title={nextLabel ?? t('next')}
            onPress={onNext}
            disabled={nextDisabled}
            style={styles.nextBtn}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: spacing.md },
  dots: { flexDirection: 'row', gap: spacing.xs, justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  dotActive: { backgroundColor: colors.primary },
  progress: { color: colors.textMuted, textAlign: 'center', fontSize: 13 },
  body: { flex: 1, gap: spacing.md },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  backBtn: { minWidth: 80 },
  backText: { color: colors.primary, fontWeight: '600' },
  nextBtn: { flex: 1 },
});
