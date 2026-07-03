import { useState } from 'react';
import { Text, Switch, View, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LOCALES } from '@mindmirror/core';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { useApp } from '../../src/providers/AppProvider';
import { changeLanguage } from '../../src/i18n';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';

export default function LanguageScreen() {
  const { t } = useTranslation(['onboarding', 'common']);
  const { repos } = useApp();
  const [useDevice, setUseDevice] = useState(true);
  const [locale, setLocale] = useState('pt-BR');

  const save = async () => {
    if (!repos) return;
    const localeMode = useDevice ? 'device' : 'manual';
    await repos.settings.set('localeMode', localeMode);
    await repos.settings.set('locale', locale);
    await changeLanguage(localeMode, locale);
    router.push('/onboarding/reminders');
  };

  return (
    <Screen title={t('onboarding:language.title')}>
      <View style={styles.row}>
        <Text style={styles.label}>{t('onboarding:language.useDevice')}</Text>
        <Switch value={useDevice} onValueChange={setUseDevice} />
      </View>
      {!useDevice &&
        SUPPORTED_LOCALES.map((item) => (
          <Pressable
            key={item.code}
            onPress={() => setLocale(item.code)}
            style={[styles.option, locale === item.code && styles.optionActive]}
          >
            <Text style={styles.optionText}>{item.nativeName}</Text>
          </Pressable>
        ))}
      <Button title={t('common:continue')} onPress={save} style={styles.btn} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { color: colors.text, fontSize: 16 },
  option: {
    padding: spacing.md,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionActive: { borderColor: colors.primary, backgroundColor: colors.surfaceElevated },
  optionText: { color: colors.text },
  btn: { marginTop: 'auto' },
});
