import { Text, StyleSheet, Linking } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '../src/components/Screen';
import { Button } from '../src/components/Button';
import { getCrisisResources } from '../src/features/crisis-resources';
import { i18n } from '../src/i18n';
import { colors } from '../src/theme/colors';
import { spacing } from '../src/theme/spacing';

export default function CrisisScreen() {
  const { t } = useTranslation('safety');
  const resources = getCrisisResources(i18n.language);

  return (
    <Screen title={t('crisis.title')}>
      <Text style={styles.body}>{t('crisis.body')}</Text>
      {resources.map((r) => (
        <Text key={r.id} style={styles.resource}>
          {t(r.labelKey)}
        </Text>
      ))}
      <Text style={styles.help}>{t('crisis.seekHelp')}</Text>
      <Button title={t('crisis.callPrimary')} onPress={() => Linking.openURL(resources[0].telUri)} />
      <Button title={t('crisis.safe')} onPress={() => router.back()} variant="secondary" style={styles.btn} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { color: colors.text, fontSize: 16, lineHeight: 24, flex: 1 },
  resource: { color: colors.primary, fontSize: 18, fontWeight: '600' },
  help: { color: colors.textMuted, marginTop: spacing.md },
  btn: { marginTop: spacing.md },
});
