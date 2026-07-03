import { Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { colors } from '../../src/theme/colors';

export default function DisclaimerScreen() {
  const { t } = useTranslation(['onboarding', 'common']);

  return (
    <Screen title={t('onboarding:disclaimer.title')}>
      <Text style={styles.body}>{t('onboarding:disclaimer.body')}</Text>
      <Button
        title={t('onboarding:disclaimer.accept')}
        onPress={() => router.push('/onboarding/privacy')}
        style={styles.btn}
      />
      <Button title={t('common:back')} onPress={() => router.back()} variant="secondary" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { color: colors.textMuted, fontSize: 16, lineHeight: 24, flex: 1 },
  btn: { marginTop: 'auto' },
});
