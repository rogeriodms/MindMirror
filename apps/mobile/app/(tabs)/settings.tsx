import { router } from 'expo-router';
import { useState, useEffect, useCallback } from 'react';
import { ScrollView, Switch, Alert, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LOCALES } from '@mindmirror/core';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { Section, Row } from '../../src/components/Section';
import { SelectableOption } from '../../src/components/SelectableOption';
import { SegmentedControl } from '../../src/components/SegmentedControl';
import { ThemedText } from '../../src/components/ThemedText';
import { useApp } from '../../src/providers/AppProvider';
import { changeLanguage } from '../../src/i18n';
import { rescheduleNotifications, cancelAllReminders } from '../../src/notifications/reschedule';
import { exportAllData } from '../../src/features/export-data';
import { createAiProvider } from '../../src/ai/analysis-queue';
import {
  downloadModel,
  getAllModelStatuses,
  MODEL_CATALOG,
  type ModelKind,
} from '../../src/ai/model-manager';
import { wipeAllData, clearDatabaseCache } from '../../src/db/database';
import { clearRepositoryCache } from '../../src/repositories';
import { clearPin } from '../../src/security/pin-storage';
import { useTheme, type ThemeMode } from '../../src/theme';
import { spacing } from '../../src/theme/spacing';

const THEME_MODES: ThemeMode[] = ['system', 'light', 'dark'];
const MODEL_KINDS: ModelKind[] = ['llm', 'embedding', 'whisper'];

export default function SettingsScreen() {
  const { t } = useTranslation(['settings', 'common']);
  const { themeMode, setThemeMode } = useTheme();
  const { repos, settings, refreshSettings } = useApp();
  const [useDevice, setUseDevice] = useState(settings?.localeMode === 'device');
  const [locale, setLocale] = useState(settings?.locale ?? 'pt-BR');
  const [exportJournal, setExportJournal] = useState(true);
  const [exportMetrics, setExportMetrics] = useState(true);
  const [exportInsights, setExportInsights] = useState(true);
  const [redactExport, setRedactExport] = useState(false);
  const [aiStatus, setAiStatus] = useState<string>('');
  const [modelStatuses, setModelStatuses] = useState<Awaited<ReturnType<typeof getAllModelStatuses>>>([]);
  const [downloadProgress, setDownloadProgress] = useState<Partial<Record<ModelKind, number>>>({});
  const [downloading, setDownloading] = useState<ModelKind | null>(null);

  const refreshAiStatus = useCallback(async () => {
    const provider = createAiProvider();
    const status = await provider.getStatus();
    const statuses = await getAllModelStatuses();
    setModelStatuses(statuses);
    const readyCount = statuses.filter((s) => s.ready).length;
    setAiStatus(
      `${t('settings:ai.active')} · ${status.modelName ?? '—'} · ${readyCount}/3 ${t('settings:ai.modelImported')}`,
    );
  }, [t]);

  useEffect(() => {
    void refreshAiStatus();
  }, [refreshAiStatus]);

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

  const handleThemeChange = async (mode: ThemeMode) => {
    await setThemeMode(mode);
    await repos.settings.set('themeMode', mode);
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

  const handleDownload = async (kind: ModelKind) => {
    setDownloading(kind);
    try {
      await downloadModel(kind, (p) => setDownloadProgress((prev) => ({ ...prev, [kind]: p })));
      await refreshAiStatus();
    } catch {
      Alert.alert(t('settings:ai.modelsTitle'), `Download failed: ${kind}`);
    } finally {
      setDownloading(null);
      setDownloadProgress((prev) => ({ ...prev, [kind]: undefined }));
    }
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

  const modelLabel = (kind: ModelKind) => {
    if (kind === 'llm') return t('settings:ai.llm');
    if (kind === 'embedding') return t('settings:ai.embedding');
    return t('settings:ai.whisper');
  };

  return (
    <Screen title={t('settings:title')} showAds>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Section title={t('settings:appearance.title')}>
          <SegmentedControl
            options={THEME_MODES.map((mode) => ({
              value: mode,
              label: t(`settings:appearance.modes.${mode}`),
            }))}
            value={themeMode}
            onChange={handleThemeChange}
          />
        </Section>

        <Section title={t('settings:language.title')}>
          <Row label={t('settings:language.useDevice')}>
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

        <Section title={t('settings:ads.title')}>
          <ThemedText variant="caption" muted>{t('settings:ads.description')}</ThemedText>
          <Row label={t('settings:ads.enabled')}>
            <Switch
              value={settings.adsEnabled}
              onValueChange={async (v) => {
                await repos.settings.set('adsEnabled', v);
                await refreshSettings();
              }}
            />
          </Row>
          <Row label={t('settings:ads.personalized')}>
            <Switch
              value={settings.adsPersonalized}
              onValueChange={async (v) => {
                await repos.settings.set('adsPersonalized', v);
                await refreshSettings();
              }}
            />
          </Row>
        </Section>

        <Section title={t('settings:ai.title')}>
          <ThemedText variant="caption" muted>{t('settings:ai.description')}</ThemedText>
          <ThemedText variant="body">{aiStatus}</ThemedText>
          <ThemedText variant="caption" muted>{t('settings:ai.devClientHint')}</ThemedText>
          <ThemedText variant="small" style={styles.modelsTitle}>{t('settings:ai.modelsTitle')}</ThemedText>
          {MODEL_KINDS.map((kind) => {
            const status = modelStatuses.find((s) => s.kind === kind);
            const progress = downloadProgress[kind];
            return (
              <View key={kind} style={styles.modelRow}>
                <ThemedText variant="body">{modelLabel(kind)}</ThemedText>
                <ThemedText variant="caption" muted>
                  {MODEL_CATALOG[kind].expectedSizeMb} MB ·{' '}
                  {status?.ready ? t('settings:ai.modelImported') : t('settings:ai.modelMissing')}
                </ThemedText>
                <Button
                  title={
                    downloading === kind && progress !== undefined
                      ? t('settings:ai.downloading', { percent: Math.round(progress * 100) })
                      : t('settings:ai.download')
                  }
                  onPress={() => void handleDownload(kind)}
                  variant="secondary"
                  disabled={downloading !== null}
                />
              </View>
            );
          })}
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

        <ThemedText variant="small" muted>{t('settings:about.disclaimer')}</ThemedText>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingBottom: spacing.xl },
  modelsTitle: { marginTop: spacing.sm },
  modelRow: { gap: spacing.xs, marginBottom: spacing.sm },
});
