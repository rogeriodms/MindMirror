import { useState, useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { i18n } from '../../src/i18n';
import { Screen } from '../../src/components/Screen';
import { SimpleLineChart } from '../../src/components/SimpleLineChart';
import { SegmentedControl } from '../../src/components/SegmentedControl';
import { Card } from '../../src/components/Card';
import { Section } from '../../src/components/Section';
import { EmptyState } from '../../src/components/EmptyState';
import { ThemedText } from '../../src/components/ThemedText';
import { useApp } from '../../src/providers/AppProvider';
import type { DashboardData } from '../../src/repositories/dashboard-repository';
import { syncHealthData } from '../../src/health/sync-health';
import { useTheme } from '../../src/theme';
import { spacing } from '../../src/theme/spacing';

export default function DashboardScreen() {
  const { t } = useTranslation(['dashboard', 'common', 'checkin']);
  const { colors } = useTheme();
  const { repos } = useApp();
  const [period, setPeriod] = useState<'7' | '30'>('7');
  const [data, setData] = useState<DashboardData | null>(null);
  const [healthSynced, setHealthSynced] = useState(false);

  const load = useCallback(async () => {
    if (!repos) return;
    if (!healthSynced) {
      await syncHealthData(repos, Number(period) as 7 | 30);
      setHealthSynced(true);
    }
    const d = await repos.dashboard.getDashboard(Number(period) as 7 | 30, i18n.language);
    setData(d);
  }, [repos, period, healthSynced]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  return (
    <Screen title={t('dashboard:title')} showAds>
      <SegmentedControl
        options={[
          { value: '7', label: t('dashboard:period7d') },
          { value: '30', label: t('dashboard:period30d') },
        ]}
        value={period}
        onChange={setPeriod}
      />

      {!data?.hasEnoughData ? (
        <EmptyState
          title={t('dashboard:insufficientData')}
          message={`${t('dashboard:emptyHint')}\n\n${t('dashboard:emptySteps')}`}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.cards}>
            <StatCard label={t('dashboard:avgMood')} value={data.avgMood.toFixed(1)} />
            <StatCard label={t('dashboard:daysRecorded')} value={String(data.daysRecorded)} />
            <StatCard label={`${data.streak} ${t('common:days')}`} value="" />
          </View>

          {data.indices ? (
            <Section title={t('dashboard:indicesTitle')}>
              <Card>
                <ThemedText variant="body" muted>{t('dashboard:wellbeing')}: {data.indices.wellbeing}</ThemedText>
                <ThemedText variant="body" muted>{t('dashboard:anxiety')}: {data.indices.anxiety}</ThemedText>
                <ThemedText variant="body" muted>{t('dashboard:discipline')}: {data.indices.discipline}</ThemedText>
                <ThemedText variant="body" muted>{t('dashboard:balance')}: {data.indices.emotionalBalance}</ThemedText>
                <ThemedText variant="body" muted>{t('dashboard:burnout')}: {data.indices.burnout}</ThemedText>
              </Card>
            </Section>
          ) : null}

          {data.patterns.length > 0 ? (
            <Section title={t('dashboard:patternsTitle')}>
              {data.patterns.map((p) => (
                <ThemedText key={p.id} variant="body">
                  {t(`dashboard:${p.messageKey}`, p.params ?? {})}
                </ThemedText>
              ))}
            </Section>
          ) : (
            <ThemedText variant="caption" muted style={styles.italic}>{t('dashboard:patternsPending')}</ThemedText>
          )}

          {data.healthCorrelations.length > 0 ? (
            <Section title={t('dashboard:healthCorrelationsTitle')}>
              {data.healthCorrelations.map((c) => (
                <ThemedText key={c.id} variant="body">
                  {t(`dashboard:${c.messageKey}`, c.params ?? {})}
                </ThemedText>
              ))}
            </Section>
          ) : null}

          {data.weeklySummary ? (
            <Section title={t('dashboard:weeklySummaryTitle')}>
              <Card>
                <ThemedText variant="body">{data.weeklySummary.content}</ThemedText>
              </Card>
            </Section>
          ) : null}

          {data.recentInsights.length > 0 ? (
            <Section title={t('dashboard:insightsTitle')}>
              {data.recentInsights.map((insight) => (
                <Card key={insight.id} style={styles.insightCard}>
                  <ThemedText variant="body">{insight.content}</ThemedText>
                  <ThemedText variant="caption" muted>
                    {t('dashboard:basedOnEntries', { count: insight.entryIds.length })}
                  </ThemedText>
                </Card>
              ))}
            </Section>
          ) : null}

          <SimpleLineChart label={t('dashboard:mood')} data={data.points.map((p) => ({ date: p.date, value: p.mood }))} color={colors.primary} />
          <SimpleLineChart label={t('dashboard:anxiety')} data={data.points.map((p) => ({ date: p.date, value: p.anxiety }))} color={colors.warning} />
          <SimpleLineChart label={t('dashboard:energy')} data={data.points.map((p) => ({ date: p.date, value: p.energy }))} color={colors.success} />
          <SimpleLineChart label={t('dashboard:sleep')} data={data.points.map((p) => ({ date: p.date, value: p.sleep }))} color={colors.evening} />
          {data.topTag ? (
            <ThemedText variant="body">{t('dashboard:topTag')}: {t(`checkin:tags.${data.topTag}`)}</ThemedText>
          ) : null}
        </ScrollView>
      )}
    </Screen>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card style={styles.statCard}>
      <ThemedText variant="small" muted>{label}</ThemedText>
      {value ? <ThemedText variant="title">{value}</ThemedText> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingBottom: spacing.xl },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  statCard: { flex: 1, minWidth: '45%' },
  italic: { fontStyle: 'italic' },
  insightCard: { marginBottom: spacing.sm },
});
