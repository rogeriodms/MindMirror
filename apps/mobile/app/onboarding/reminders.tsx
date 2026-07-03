import { useState } from 'react';
import { Text, TextInput, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { useApp } from '../../src/providers/AppProvider';
import { colors } from '../../src/theme/colors';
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
    <Screen title={t('onboarding:reminders.title')}>
      <Text style={styles.label}>{t('onboarding:reminders.morning')}</Text>
      <TextInput style={styles.input} value={morning} onChangeText={setMorning} placeholder="08:00" placeholderTextColor={colors.textMuted} />
      <Text style={styles.label}>{t('onboarding:reminders.evening')}</Text>
      <TextInput style={styles.input} value={evening} onChangeText={setEvening} placeholder="21:00" placeholderTextColor={colors.textMuted} />
      <Button title={t('common:continue')} onPress={save} style={styles.btn} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.textMuted, marginTop: spacing.sm },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.md,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  btn: { marginTop: 'auto' },
});
