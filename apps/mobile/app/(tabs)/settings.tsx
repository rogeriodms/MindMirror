import { router } from 'expo-router';
import { useState, useEffect } from 'react';
import { ScrollView, Text, Switch, View, Pressable, StyleSheet, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LOCALES } from '@mindmirror/core';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { useApp } from '../../src/providers/AppProvider';
import { changeLanguage } from '../../src/i18n';
import { rescheduleNotifications, cancelAllReminders } from '../../src/notifications/reschedule';
import { exportAllData } from '../../src/features/export-data';
import { createAiProvider } from '../../src/ai/analysis-queue';
import { getModelManifest, isModelReady } from '../../src/ai/model-manager';
import { wipeAllData, clearDatabaseCache } from '../../src/db/database';
import { clearRepositoryCache } from '../../src/repositories';
import { clearPin } from '../../src/security/pin-storage';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';

const AI_MODES = ['mock', 'on_device', 'disabled'] as const;

export default function SettingsScreen() {
  const { t } = useTranslation(['settings', 'common']);
  const { repos, settings, refreshSettings } = useApp();
  const [useDevice, setUseDevice] = useState(settings?.localeMode === 'device');
  const [locale, setLocale] = useState(settings?.locale ?? 'pt-BR');
  const [exportJournal, setExportJournal] = useState(true);
  const [exportMetrics, setExportMetrics] = useState(true);
  const [exportInsights, setExportInsights] = useState(true);
  const [redactExport, setRedactExport] = useState(false);
  const [aiStatus, setAiStatus] = useState<string>('');

  useEffect(() => {
    if (!settings) return;
    void (async () => {
      const provider = createAiProvider(settings.aiMode);
      const status = await provider.getStatus();
      const manifest = await getModelManifest();
      const modelReady = await isModelReady();
      setAiStatus(
        `${status.modelName ?? '—'} · ${modelReady ? 'imported' : 'missing'}${manifest ? ` · v${manifest.version}` : ''}`,
      );
    })();
  }, [settings?.aiMode]);

  if (!settings || !repos) return null;

  const saveLanguage = async () => {
    const localeMode = useDevice ? 'device' : 'manual';
    await repos.settings.set('localeMode', localeMode);
    await repos.settings.set('locale', locale);
    await changeLanguage(localeMode, locale);
    await refreshSettings();
  };

  const toggleNotifications = async (enabled: boolean) => {
    await repos.settings.set('notificationsEnabled', enabled);
    if (enabled) {
      const s = await repos.settings.getAll();
      await rescheduleNotifications(s.morningReminderTime, s.eveningReminderTime, true, s.locale);
    } else {
      await cancelAllReminders();
    }
    await refreshSettings();
  };

  const handleExport = async () => {
    const ok = await exportAllData(repos, {
      includeJournal: exportJournal,
      includeMetrics: exportMetrics,
      includeInsights: exportInsights,
      redactSensitive: redactExport,
    });
    if (!ok) Alert.alert(t('settings:data.exportFailed'));
  };

  const deleteAll = () => {
    Alert.alert(t('settings:data.deleteAll'), t('settings:data.deleteConfirm'), [
      { text: t('common:cancel'), style: 'cancel' },
      {
        text: t('common:delete'),
        style: 'destructive',
        onPress: async () => {
          await wipeAllData(repos.db);
          await clearPin();
          clearRepositoryCache();
          clearDatabaseCache();
          router.replace('/onboarding/welcome');
        },
      },
    ]);
  };

  return (
    <Screen title={t('settings:title')}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Section title={t('settings:language.title')}>
          <Row label={t('settings:language.useDevice')}>
            <Switch value={useDevice} onValueChange={setUseDevice} />
          </Row>
          {!useDevice &&
            SUPPORTED_LOCALES.map((item) => (
              <Pressable key={item.code} onPress={() => setLocale(item.code)} style={[styles.locale, locale === item.code && styles.localeActive]}>
                <Text style={styles.localeText}>{item.nativeName}</Text>
              </Pressable>
            ))}
          <Button title={t('common:save')} onPress={saveLanguage} variant="secondary" />
        </Section>

        <Section title={t('settings:notifications.title')}>
          <Row label={t('settings:notifications.enabled')}>
            <Switch value={settings.notificationsEnabled} onValueChange={toggleNotifications} />
          </Row>
        </Section>

        <Section title={t('settings:security.title')}>
          <Row label={t('settings:security.biometric')}>
            <Switch
              value={settings.biometricLock}
              onValueChange={async (v) => {
                await repos.settings.set('biometricLock', v);
                if (v) await repos.settings.set('pinEnabled', true);
                await refreshSettings();
              }}
            />
          </Row>
        </Section>

        <Section title={t('settings:ai.title')}>
          <Text style={styles.hint}>{t('settings:ai.description')}</Text>
          {AI_MODES.map((mode) => (
            <Pressable
              key={mode}
              onPress={async () => {
                await repos.settings.set('aiMode', mode);
                await refreshSettings();
              }}
              style={[styles.locale, settings.aiMode === mode && styles.localeActive]}
            >
              <Text style={styles.localeText}>{t(`settings:ai.modes.${mode}`)}</Text>
            </Pressable>
          ))}
          <Text style={styles.hint}>{aiStatus}</Text>
        </Section>

        <Section title={t('settings:data.title')}>
          <Row label={t('settings:data.exportIncludeJournal')}>
            <Switch value={exportJournal} onValueChange={setExportJournal} />
          </Row>
          <Row label={t('settings:data.exportIncludeMetrics')}>
            <Switch value={exportMetrics} onValueChange={setExportMetrics} />
          </Row>
          <Row label={t('settings:data.exportIncludeInsights')}>
            <Switch value={exportInsights} onValueChange={setExportInsights} />
          </Row>
          <Row label={t('settings:data.exportRedact')}>
            <Switch value={redactExport} onValueChange={setRedactExport} />
          </Row>
          <Button title={t('settings:data.export')} onPress={handleExport} variant="secondary" />
          <Button title={t('settings:data.deleteAll')} onPress={deleteAll} variant="danger" />
        </Section>

        <Text style={styles.disclaimer}>{t('settings:about.disclaimer')}</Text>
      </ScrollView>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingBottom: spacing.xl },
  section: { gap: spacing.sm },
  sectionTitle: { color: colors.text, fontWeight: '700', fontSize: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLabel: { color: colors.textMuted, flex: 1, marginRight: spacing.sm },
  locale: { padding: spacing.md, borderRadius: 10, backgroundColor: colors.surface },
  localeActive: { borderWidth: 1, borderColor: colors.primary },
  localeText: { color: colors.text },
  hint: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  disclaimer: { color: colors.textMuted, fontSize: 12, lineHeight: 18 },
});
