import { useEffect, useState } from 'react';
import { ScrollView, Text, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import type { DailyPeriod, EveningContent, MorningContent } from '@mindmirror/core';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { useApp } from '../../src/providers/AppProvider';
import { todayDateString } from '../../src/utils/date';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';

export default function CheckinDetailScreen() {
  const { period } = useLocalSearchParams<{ period: DailyPeriod }>();
  const { t } = useTranslation(['checkin', 'common']);
  const { repos } = useApp();
  const [content, setContent] = useState<MorningContent | EveningContent | null>(null);
  const date = todayDateString();

  useEffect(() => {
    if (!repos || !period) return;
    void repos.dailyEntries.getByDateAndPeriod(date, period).then((entry) => {
      if (entry) setContent(entry.content as MorningContent | EveningContent);
    });
  }, [repos, period, date]);

  if (!period || (period !== 'morning' && period !== 'evening')) {
    return (
      <Screen>
        <Text style={styles.muted}>{t('common:error')}</Text>
      </Screen>
    );
  }

  if (!content) {
    return (
      <Screen title={t(`checkin:${period}.title`)}>
        <Text style={styles.muted}>{t('checkin:detail.notFound')}</Text>
        <Button title={t('checkin:detail.start')} onPress={() => router.replace(`/checkin/${period}`)} />
      </Screen>
    );
  }

  const morning = period === 'morning' ? (content as MorningContent) : null;
  const evening = period === 'evening' ? (content as EveningContent) : null;

  return (
    <Screen title={t(`checkin:${period}.title`)}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.date}>{date}</Text>

        {morning ? (
          <>
            <DetailRow label={t('checkin:morning.wakeFeeling')} value={String(morning.wakeFeeling)} />
            <DetailRow label={t('checkin:morning.sleepQuality')} value={String(morning.sleepQuality)} />
            <DetailRow label={t('checkin:morning.mainGoal')} value={morning.mainGoal} />
            {morning.gratitude?.length ? (
              <DetailRow label={t('checkin:morning.gratitude')} value={morning.gratitude.join('\n')} />
            ) : null}
            {morning.possibleObstacle ? (
              <DetailRow label={t('checkin:morning.possibleObstacle')} value={morning.possibleObstacle} />
            ) : null}
            {morning.plannedReaction ? (
              <DetailRow label={t('checkin:morning.plannedReaction')} value={morning.plannedReaction} />
            ) : null}
          </>
        ) : null}

        {evening ? (
          <>
            <DetailRow label={t('checkin:evening.dayRating')} value={String(evening.dayRating)} />
            {evening.biggestWin ? <DetailRow label={t('checkin:evening.biggestWin')} value={evening.biggestWin} /> : null}
            {evening.biggestMistake ? <DetailRow label={t('checkin:evening.biggestMistake')} value={evening.biggestMistake} /> : null}
            {evening.learned ? <DetailRow label={t('checkin:evening.learned')} value={evening.learned} /> : null}
            {evening.improveTomorrow ? <DetailRow label={t('checkin:evening.improveTomorrow')} value={evening.improveTomorrow} /> : null}
          </>
        ) : null}

        <Button title={t('common:edit')} onPress={() => router.push(`/checkin/${period}`)} variant="secondary" />
        <Button title={t('common:back')} onPress={() => router.back()} variant="secondary" />
      </ScrollView>
    </Screen>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.md, paddingBottom: spacing.xl },
  date: { color: colors.textMuted, fontSize: 13 },
  row: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: { color: colors.textMuted, fontSize: 12, marginBottom: spacing.xs },
  value: { color: colors.text, fontSize: 15, lineHeight: 22 },
  muted: { color: colors.textMuted },
});
