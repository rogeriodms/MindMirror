import { useCallback, useState } from 'react';
import { Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { CheckinCard } from '../../src/components/CheckinCard';
import { Button } from '../../src/components/Button';
import { useApp } from '../../src/providers/AppProvider';
import type { HomeSummary } from '../../src/repositories/home-repository';
import { formatDisplayDate } from '../../src/utils/date';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { i18n } from '../../src/i18n';

export default function HomeScreen() {
  const { t } = useTranslation(['home', 'common', 'checkin']);
  const { repos } = useApp();
  const [summary, setSummary] = useState<HomeSummary | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!repos) return;
    const data = await repos.home.getTodaySummary();
    setSummary(data);
  }, [repos]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  if (!summary) {
    return <Screen title={t('home:title')}><Text style={styles.muted}>{t('common:loading')}</Text></Screen>;
  }

  return (
    <Screen>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        contentContainerStyle={styles.scroll}
      >
        <Text style={styles.greeting}>{t('home:greeting')}</Text>
        <Text style={styles.date}>{formatDisplayDate(summary.date, i18n.language)}</Text>
        <Text style={styles.streak}>{t('home:streak', { count: summary.streak })}</Text>

        <CheckinCard
          title={t('home:morningCard')}
          done={summary.morningDone}
          doneLabel={t('home:done')}
          pendingLabel={t('home:pending')}
          onPress={() =>
            summary.morningDone
              ? router.push('/checkin/detail?period=morning')
              : router.push('/checkin/morning')
          }
          accent={colors.morning}
        />
        <CheckinCard
          title={t('home:eveningCard')}
          done={summary.eveningDone}
          doneLabel={t('home:done')}
          pendingLabel={t('home:pending')}
          onPress={() =>
            summary.eveningDone
              ? router.push('/checkin/detail?period=evening')
              : router.push('/checkin/evening')
          }
          accent={colors.evening}
        />

        <Button title={t('home:quickMood')} onPress={() => router.push('/checkin/quick')} variant="secondary" />
        <Button title={t('home:journal')} onPress={() => router.push('/journal/new')} variant="secondary" />
        <Button title={t('home:voiceJournal')} onPress={() => router.push('/journal/voice')} variant="secondary" />

        {summary.goalText ? (
          <Text style={styles.goal}>
            {t('home:todayGoal')}: {summary.goalText}
            {summary.goalStatus ? ` (${t(`checkin:goalStatus.${summary.goalStatus}`)})` : ''}
          </Text>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.md, paddingBottom: spacing.xl },
  greeting: { fontSize: 16, color: colors.textMuted },
  date: { fontSize: 22, fontWeight: '700', color: colors.text, textTransform: 'capitalize' },
  streak: { color: colors.primary, fontWeight: '600', marginBottom: spacing.sm },
  goal: { color: colors.text, backgroundColor: colors.surface, padding: spacing.md, borderRadius: 12 },
  muted: { color: colors.textMuted },
});
