import { StyleSheet, Linking } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '../src/components/Screen';
import { Button } from '../src/components/Button';
import { ThemedText } from '../src/components/ThemedText';
import { getCrisisResources } from '../src/features/crisis-resources';
import { i18n } from '../src/i18n';
import { useTheme } from '../src/theme';
import { spacing } from '../src/theme/spacing';

export default function CrisisScreen() {
  const { t } = useTranslation('safety');
  const { colors } = useTheme();
  const resources = getCrisisResources(i18n.language);

  return (
    <Screen title={t('crisis.title')} showBack onBack={() => router.back()}>
      <ThemedText variant="body" style={styles.body}>{t('crisis.body')}</ThemedText>
      {resources.map((r) => (
        <ThemedText key={r.id} variant="subtitle" style={{ color: colors.primary }}>
          {t(r.labelKey)}
        </ThemedText>
      ))}
      <ThemedText variant="body" muted style={styles.help}>{t('crisis.seekHelp')}</ThemedText>
      <Button title={t('crisis.callPrimary')} onPress={() => Linking.openURL(resources[0].telUri)} />
      <Button title={t('crisis.safe')} onPress={() => router.back()} variant="secondary" style={styles.btn} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1 },
  help: { marginTop: spacing.md },
  btn: { marginTop: spacing.md },
});
