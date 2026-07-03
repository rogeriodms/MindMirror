import { Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { colors } from '../../src/theme/colors';

export default function PrivacyScreen() {
  const { t } = useTranslation(['onboarding', 'common']);

  return (
    <Screen title={t('onboarding:privacy.title')}>
      <Text style={styles.body}>{t('onboarding:privacy.body')}</Text>
      <Button title={t('common:continue')} onPress={() => router.push('/onboarding/language')} style={styles.btn} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { color: colors.textMuted, fontSize: 16, lineHeight: 24, flex: 1 },
  btn: { marginTop: 'auto' },
});
