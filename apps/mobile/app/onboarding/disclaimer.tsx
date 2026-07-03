import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { ThemedText } from '../../src/components/ThemedText';

export default function DisclaimerScreen() {
  const { t } = useTranslation(['onboarding', 'common']);

  return (
    <Screen title={t('onboarding:disclaimer.title')} showBack onBack={() => router.back()}>
      <ThemedText variant="body" muted style={styles.body}>{t('onboarding:disclaimer.body')}</ThemedText>
      <Button
        title={t('onboarding:disclaimer.accept')}
        onPress={() => router.push('/onboarding/privacy')}
        style={styles.btn}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1 },
  btn: { marginTop: 'auto' },
});
