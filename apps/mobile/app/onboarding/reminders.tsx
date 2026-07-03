import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { ThemedText } from '../../src/components/ThemedText';
import { useApp } from '../../src/providers/AppProvider';
import { spacing } from '../../src/theme/spacing';

export default function RemindersScreen() {
  const { t } = useTranslation(['onboarding', 'common']);
  const { repos } = useApp();
  const [morning, setMorning] = useState('08:00');
  const [evening, setEvening] = useState('21:00');

  const save = async () => {
    if (!repos) return;
    await repos.settings.set('morningReminderTime', morning);
    await repos.settings.set('eveningReminderTime', evening);
    router.push('/onboarding/biometric');
  };

  return (
    <Screen title={t('onboarding:reminders.title')} showBack onBack={() => router.back()}>
      <ThemedText variant="label" muted>{t('onboarding:reminders.morning')}</ThemedText>
      <Input value={morning} onChangeText={setMorning} placeholder="08:00" />
      <ThemedText variant="label" muted style={styles.eveningLabel}>{t('onboarding:reminders.evening')}</ThemedText>
      <Input value={evening} onChangeText={setEvening} placeholder="21:00" />
      <Button title={t('common:continue')} onPress={save} style={styles.btn} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  eveningLabel: { marginTop: spacing.sm },
  btn: { marginTop: 'auto' },
});
