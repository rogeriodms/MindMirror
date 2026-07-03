import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { ThemedText } from '../../src/components/ThemedText';
import { useApp } from '../../src/providers/AppProvider';
import { rescheduleNotifications } from '../../src/notifications/reschedule';
import { changeLanguage } from '../../src/i18n';

export default function BiometricScreen() {
  const { t } = useTranslation(['onboarding', 'common']);
  const { repos, refreshSettings } = useApp();

  const finish = async (enableBiometric: boolean) => {
    if (!repos) return;
    await repos.settings.set('biometricLock', enableBiometric);
    if (enableBiometric) await repos.settings.set('pinEnabled', true);
    await repos.settings.set('onboardingCompleted', true);
    await repos.settings.set('disclaimerAcceptedAt', new Date().toISOString());
    const settings = await repos.settings.getAll();
    await changeLanguage(settings.localeMode, settings.locale);
    await rescheduleNotifications(
      settings.morningReminderTime,
      settings.eveningReminderTime,
      settings.notificationsEnabled,
      settings.locale,
    );
    await refreshSettings();
    router.replace('/(tabs)');
  };

  return (
    <Screen title={t('onboarding:biometric.title')} showBack onBack={() => router.back()}>
      <ThemedText variant="body" muted style={styles.body}>{t('onboarding:biometric.body')}</ThemedText>
      <Button title={t('onboarding:biometric.enable')} onPress={() => finish(true)} style={styles.btn} />
      <Button title={t('onboarding:biometric.skip')} onPress={() => finish(false)} variant="secondary" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1 },
  btn: { marginTop: 'auto' },
});
