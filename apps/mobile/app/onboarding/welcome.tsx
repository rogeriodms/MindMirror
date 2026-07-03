import { Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';

export default function WelcomeScreen() {
  const { t } = useTranslation(['onboarding', 'common']);

  return (
    <Screen>
      <Text style={styles.emoji}>🪞</Text>
      <Text style={styles.title}>{t('onboarding:welcome.title')}</Text>
      <Text style={styles.sub}>{t('onboarding:welcome.subtitle')}</Text>
      <Button title={t('common:continue')} onPress={() => router.push('/onboarding/disclaimer')} style={styles.btn} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  emoji: { fontSize: 48, marginTop: spacing.xl },
  title: { fontSize: 28, fontWeight: '700', color: colors.text },
  sub: { fontSize: 16, color: colors.textMuted, lineHeight: 24 },
  btn: { marginTop: 'auto' },
});
