import { useState, useCallback } from 'react';
import { ScrollView, Text, Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { i18n } from '../../src/i18n';
import { Screen } from '../../src/components/Screen';
import { SimpleLineChart } from '../../src/components/SimpleLineChart';
import { useApp } from '../../src/providers/AppProvider';
import type { DashboardData } from '../../src/repositories/dashboard-repository';
import { syncHealthData } from '../../src/health/sync-health';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';

export default function DashboardScreen() {
  const { t } = useTranslation(['dashboard', 'common', 'checkin']);
  const { repos } = useApp();
  const [period, setPeriod] = useState<7 | 30>(7);
  const [data, setData] = useState<DashboardData | null>(null);
  const [healthSynced, setHealthSynced] = useState(false);

  const load = useCallback(async () => {
    if (!repos) return;
    if (!healthSynced) {
      await syncHealthData(repos, period);
      setHealthSynced(true);
    }
    const d = await repos.dashboard.getDashboard(period, i18n.language);
    setData(d);
  }, [repos, period, healthSynced]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  return (
    <Screen title={t('dashboard:title')}>
      <View style={styles.periodRow}>
        {([7, 30] as const).map((p) => (
          <Pressable key={p} onPress={() => setPeriod(p)} style={[styles.periodBtn, period === p && styles.periodActive]}>
            <Text style={styles.periodText}>{p === 7 ? t('dashboard:period7d') : t('dashboard:period30d')}</Text>
          </Pressable>
        ))}
      </View>

      {!data?.hasEnoughData ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.empty}>{t('dashboard:insufficientData')}</Text>
          <Text style={styles.emptyHint}>{t('dashboard:emptyHint')}</Text>
          <Text style={styles.emptySteps}>{t('dashboard:emptySteps')}</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.cards}>
            <StatCard label={t('dashboard:avgMood')} value={data.avgMood.toFixed(1)} />
            <StatCard label={t('dashboard:daysRecorded')} value={String(data.daysRecorded)} />
            <StatCard label={`${data.streak} ${t('common:days')}`} value="" />
          </View>

          {data.indices ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('dashboard:indicesTitle')}</Text>
              <Text style={styles.indexRow}>{t('dashboard:wellbeing')}: {data.indices.wellbeing}</Text>
              <Text style={styles.indexRow}>{t('dashboard:anxiety')}: {data.indices.anxiety}</Text>
              <Text style={styles.indexRow}>{t('dashboard:discipline')}: {data.indices.discipline}</Text>
              <Text style={styles.indexRow}>{t('dashboard:balance')}: {data.indices.emotionalBalance}</Text>
              <Text style={styles.indexRow}>{t('dashboard:burnout')}: {data.indices.burnout}</Text>
            </View>
          ) : null}

          {data.patterns.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('dashboard:patternsTitle')}</Text>
              {data.patterns.map((p) => (
                <Text key={p.id} style={styles.pattern}>
                  {t(`dashboard:${p.messageKey}`, p.params ?? {})}
                </Text>
              ))}
            </View>
          ) : (
            <Text style={styles.patternHint}>{t('dashboard:patternsPending')}</Text>
          )}

          {data.healthCorrelations.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('dashboard:healthCorrelationsTitle')}</Text>
              {data.healthCorrelations.map((c) => (
                <Text key={c.id} style={styles.pattern}>
                  {t(`dashboard:${c.messageKey}`, c.params ?? {})}
                </Text>
              ))}
            </View>
          ) : null}

          <SimpleLineChart label={t('dashboard:mood')} data={data.points.map((p) => ({ date: p.date, value: p.mood }))} color={colors.primary} />
          <SimpleLineChart label={t('dashboard:anxiety')} data={data.points.map((p) => ({ date: p.date, value: p.anxiety }))} color={colors.warning} />
          <SimpleLineChart label={t('dashboard:energy')} data={data.points.map((p) => ({ date: p.date, value: p.energy }))} color={colors.success} />
          <SimpleLineChart label={t('dashboard:sleep')} data={data.points.map((p) => ({ date: p.date, value: p.sleep }))} color={colors.evening} />
          {data.topTag ? <Text style={styles.topTag}>{t('dashboard:topTag')}: {t(`checkin:tags.${data.topTag}`)}</Text> : null}
        </ScrollView>
      )}
    </Screen>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardLabel}>{label}</Text>
      {value ? <Text style={styles.cardValue}>{value}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  periodRow: { flexDirection: 'row', gap: spacing.sm },
  periodBtn: { flex: 1, padding: spacing.sm, borderRadius: 10, backgroundColor: colors.surface, alignItems: 'center' },
  periodActive: { backgroundColor: colors.primary },
  periodText: { color: colors.text, fontWeight: '600' },
  scroll: { gap: spacing.lg, paddingBottom: spacing.xl },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  card: { flex: 1, minWidth: '45%', backgroundColor: colors.surface, padding: spacing.md, borderRadius: 12, borderWidth: 1, borderColor: colors.border },
  cardLabel: { color: colors.textMuted, fontSize: 12 },
  cardValue: { color: colors.text, fontSize: 22, fontWeight: '700', marginTop: spacing.xs },
  section: { backgroundColor: colors.surface, padding: spacing.md, borderRadius: 12, gap: spacing.sm },
  sectionTitle: { color: colors.text, fontWeight: '700', fontSize: 15 },
  indexRow: { color: colors.textMuted, fontSize: 14 },
  pattern: { color: colors.text, fontSize: 14, lineHeight: 20 },
  patternHint: { color: colors.textMuted, fontSize: 13, fontStyle: 'italic' },
  emptyWrap: { marginTop: spacing.xl, gap: spacing.md },
  empty: { color: colors.textMuted, textAlign: 'center', fontSize: 16 },
  emptyHint: { color: colors.text, textAlign: 'center', lineHeight: 22 },
  emptySteps: { color: colors.textMuted, textAlign: 'center', fontSize: 13, lineHeight: 20 },
  topTag: { color: colors.text, fontSize: 14 },
});
