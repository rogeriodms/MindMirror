import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { ThemedText } from '../../src/components/ThemedText';

export default function PrivacyScreen() {
  const { t } = useTranslation(['onboarding', 'common']);

  return (
    <Screen title={t('onboarding:privacy.title')} showBack onBack={() => router.back()}>
      <ThemedText variant="body" muted style={styles.body}>{t('onboarding:privacy.body')}</ThemedText>
      <Button title={t('common:continue')} onPress={() => router.push('/onboarding/language')} style={styles.btn} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1 },
  btn: { marginTop: 'auto' },
});
