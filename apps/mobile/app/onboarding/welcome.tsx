import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { ThemedText } from '../../src/components/ThemedText';
import { spacing } from '../../src/theme/spacing';

export default function WelcomeScreen() {
  const { t } = useTranslation(['onboarding', 'common']);

  return (
    <Screen>
      <ThemedText style={styles.emoji}>🪞</ThemedText>
      <ThemedText variant="display">{t('onboarding:welcome.title')}</ThemedText>
      <ThemedText variant="body" muted>{t('onboarding:welcome.subtitle')}</ThemedText>
      <Button title={t('common:continue')} onPress={() => router.push('/onboarding/disclaimer')} style={styles.btn} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  emoji: { fontSize: 48, marginTop: spacing.xl },
  btn: { marginTop: 'auto' },
});
