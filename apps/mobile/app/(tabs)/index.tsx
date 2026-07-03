import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { ThemedText } from '../../src/components/ThemedText';
import { HomeHeroCard } from '../../src/components/home/HomeHeroCard';
import { DailyProgressCard } from '../../src/components/home/DailyProgressCard';
import { ModernCheckinCard } from '../../src/components/home/ModernCheckinCard';
import { QuickActionGrid } from '../../src/components/home/QuickActionGrid';
import { HomeGoalCard } from '../../src/components/home/HomeGoalCard';
import { useApp } from '../../src/providers/AppProvider';
import type { HomeSummary } from '../../src/repositories/home-repository';
import { formatDisplayDate } from '../../src/utils/date';
import { useTheme } from '../../src/theme';
import { spacing } from '../../src/theme/spacing';
import { i18n } from '../../src/i18n';

function progressMessage(
  morningDone: boolean,
  eveningDone: boolean,
  t: (key: string) => string,
): string {
  const done = (morningDone ? 1 : 0) + (eveningDone ? 1 : 0);
  if (done === 0) return t('home:progress.none');
  if (done === 2) return t('home:progress.complete');
  return t('home:progress.partial');
}

export default function HomeScreen() {
  const { t } = useTranslation(['home', 'common', 'checkin']);
  const { colors } = useTheme();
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

  const quickActions = useMemo(
    () => [
      {
        id: 'mood',
        icon: 'happy-outline' as const,
        title: t('home:quickMood'),
        subtitle: t('home:quickMoodSubtitle'),
        iconColor: colors.primary,
        iconBg: colors.primarySoft,
        onPress: () => router.push('/checkin/quick'),
      },
      {
        id: 'journal',
        icon: 'create-outline' as const,
        title: t('home:journal'),
        subtitle: t('home:journalSubtitle'),
        iconColor: colors.evening,
        iconBg: colors.eveningSoft,
        onPress: () => router.push('/journal/new'),
      },
      {
        id: 'voice',
        icon: 'mic-outline' as const,
        title: t('home:voiceJournal'),
        subtitle: t('home:voiceJournalSubtitle'),
        iconColor: colors.morning,
        iconBg: colors.morningSoft,
        onPress: () => router.push('/journal/voice'),
      },
    ],
    [t, colors],
  );

  if (!summary) {
    return (
      <Screen showAds>
        <ThemedText muted>{t('common:loading')}</ThemedText>
      </Screen>
    );
  }

  const goalStatusLabel = summary.goalStatus
    ? t(`checkin:goalStatus.${summary.goalStatus}`)
    : null;

  return (
    <Screen showAds>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <HomeHeroCard
          greeting={t('home:greeting')}
          dateLabel={formatDisplayDate(summary.date, i18n.language)}
          streakLabel={t('home:streak', { count: summary.streak })}
        />

        <DailyProgressCard
          morningDone={summary.morningDone}
          eveningDone={summary.eveningDone}
          progressLabel={t('home:progress.title')}
          message={progressMessage(summary.morningDone, summary.eveningDone, t)}
        />

        <ModernCheckinCard
          period="morning"
          title={t('home:morningCard')}
          done={summary.morningDone}
          doneLabel={t('home:done')}
          pendingLabel={t('home:pending')}
          actionLabel={summary.morningDone ? t('home:viewRecord') : t('home:startCheckin')}
          onPress={() =>
            summary.morningDone
              ? router.push('/checkin/detail?period=morning')
              : router.push('/checkin/morning')
          }
        />

        <ModernCheckinCard
          period="evening"
          title={t('home:eveningCard')}
          done={summary.eveningDone}
          doneLabel={t('home:done')}
          pendingLabel={t('home:pending')}
          actionLabel={summary.eveningDone ? t('home:viewRecord') : t('home:startCheckin')}
          onPress={() =>
            summary.eveningDone
              ? router.push('/checkin/detail?period=evening')
              : router.push('/checkin/evening')
          }
        />

        <QuickActionGrid title={t('home:actions.title')} actions={quickActions} />

        <HomeGoalCard
          goalText={summary.goalText}
          goalStatusLabel={goalStatusLabel}
          title={t('home:todayGoal')}
          emptyTitle={t('home:goal.emptyTitle')}
          emptySubtitle={t('home:goal.emptySubtitle')}
          onStartMorning={
            summary.morningDone ? undefined : () => router.push('/checkin/morning')
          }
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.md, paddingBottom: spacing.xl },
});
