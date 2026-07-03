import { useState } from 'react';
import { Switch, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LOCALES } from '@mindmirror/core';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { Row } from '../../src/components/Section';
import { SelectableOption } from '../../src/components/SelectableOption';
import { useApp } from '../../src/providers/AppProvider';
import { changeLanguage } from '../../src/i18n';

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
    <Screen title={t('onboarding:language.title')} showBack onBack={() => router.back()}>
      <Row label={t('onboarding:language.useDevice')}>
        <Switch value={useDevice} onValueChange={setUseDevice} />
      </Row>
      {!useDevice &&
        SUPPORTED_LOCALES.map((item) => (
          <SelectableOption
            key={item.code}
            label={item.nativeName}
            selected={locale === item.code}
            onPress={() => setLocale(item.code)}
          />
        ))}
      <Button title={t('common:continue')} onPress={save} style={styles.btn} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  btn: { marginTop: 'auto' },
});
