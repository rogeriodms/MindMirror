import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import type { GoalStatus, EveningContent } from '@mindmirror/core';
import { Screen } from '../../src/components/Screen';
import { Input } from '../../src/components/Input';
import { Chip } from '../../src/components/Chip';
import { ThemedText } from '../../src/components/ThemedText';
import { ScaleSlider } from '../../src/components/ScaleSlider';
import { WizardSteps } from '../../src/components/WizardSteps';
import { useApp } from '../../src/providers/AppProvider';
import { useConfirmBack } from '../../src/navigation/useConfirmBack';
import { todayDateString } from '../../src/utils/date';
import { spacing } from '../../src/theme/spacing';

const GOAL_STATUSES: GoalStatus[] = ['done', 'partial', 'not_done'];
const STEPS = 3;

export default function EveningCheckinScreen() {
  const { t } = useTranslation(['checkin', 'common']);
  const { repos } = useApp();
  const [step, setStep] = useState(0);
  const [dayRating, setDayRating] = useState(5);
  const [mood, setMood] = useState(5);
  const [anxiety, setAnxiety] = useState(5);
  const [stress, setStress] = useState(5);
  const [energy, setEnergy] = useState(5);
  const [biggestWin, setBiggestWin] = useState('');
  const [biggestMistake, setBiggestMistake] = useState('');
  const [learned, setLearned] = useState('');
  const [improveTomorrow, setImproveTomorrow] = useState('');
  const [goalStatus, setGoalStatus] = useState<GoalStatus>('done');

  const hasData =
    dayRating !== 5 ||
    mood !== 5 ||
    anxiety !== 5 ||
    stress !== 5 ||
    energy !== 5 ||
    biggestWin.trim().length > 0 ||
    biggestMistake.trim().length > 0 ||
    learned.trim().length > 0 ||
    improveTomorrow.trim().length > 0 ||
    goalStatus !== 'done';

  const confirmBack = useConfirmBack(hasData);
  const handleBack = step > 0 ? () => setStep(step - 1) : confirmBack;

  useEffect(() => {
    if (!repos) return;
    const date = todayDateString();
    void repos.dailyEntries.getByDateAndPeriod(date, 'evening').then((entry) => {
      if (!entry) return;
      const c = entry.content as EveningContent;
      setDayRating(c.dayRating);
      setBiggestWin(c.biggestWin ?? '');
      setBiggestMistake(c.biggestMistake ?? '');
      setLearned(c.learned ?? '');
      setImproveTomorrow(c.improveTomorrow ?? '');
    });
    void repos.emotionalMetrics.getLatestByDate(date).then((latest) => {
      if (latest) {
        setMood(latest.mood);
        setAnxiety(latest.anxiety);
        setStress(latest.stress);
        setEnergy(latest.energy);
      }
    });
    void repos.dailyGoals.getByDate(date).then((goal) => {
      if (goal?.status) setGoalStatus(goal.status);
    });
  }, [repos]);

  const save = async () => {
    if (!repos) return;
    const date = todayDateString();
    const content: EveningContent = {
      dayRating,
      biggestWin: biggestWin.trim() || undefined,
      biggestMistake: biggestMistake.trim() || undefined,
      learned: learned.trim() || undefined,
      improveTomorrow: improveTomorrow.trim() || undefined,
    };
    const entry = await repos.dailyEntries.upsert(date, 'evening', content);
    await repos.emotionalMetrics.save({
      date,
      mood,
      anxiety,
      stress,
      energy,
      entryId: entry.id,
    });
    const goal = await repos.dailyGoals.getByDate(date);
    if (goal) await repos.dailyGoals.updateStatus(date, goalStatus);
    router.back();
  };

  return (
    <Screen title={t('checkin:evening.title')} showBack onBack={handleBack}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <WizardSteps
          step={step}
          totalSteps={STEPS}
          onBack={step > 0 ? () => setStep(step - 1) : undefined}
          onNext={step < STEPS - 1 ? () => setStep(step + 1) : save}
          nextLabel={step < STEPS - 1 ? t('common:next') : t('common:save')}
        >
          {step === 0 ? (
            <>
              <ScaleSlider label={t('checkin:evening.dayRating')} value={dayRating} onChange={setDayRating} />
              <ScaleSlider label={t('checkin:evening.mood')} value={mood} onChange={setMood} />
              <ScaleSlider label={t('checkin:evening.anxiety')} value={anxiety} onChange={setAnxiety} />
              <ScaleSlider label={t('checkin:evening.stress')} value={stress} onChange={setStress} />
              <ScaleSlider label={t('checkin:evening.energy')} value={energy} onChange={setEnergy} />
            </>
          ) : null}
          {step === 1 ? (
            <>
              <Input placeholder={t('checkin:evening.biggestWin')} value={biggestWin} onChangeText={setBiggestWin} />
              <Input placeholder={t('checkin:evening.biggestMistake')} value={biggestMistake} onChangeText={setBiggestMistake} />
              <Input placeholder={t('checkin:evening.learned')} value={learned} onChangeText={setLearned} />
            </>
          ) : null}
          {step === 2 ? (
            <>
              <ThemedText variant="label" muted>{t('checkin:evening.goalStatus')}</ThemedText>
              <View style={styles.chipRow}>
                {GOAL_STATUSES.map((s) => (
                  <Chip
                    key={s}
                    label={t(`checkin:goalStatus.${s}`)}
                    selected={goalStatus === s}
                    onPress={() => setGoalStatus(s)}
                  />
                ))}
              </View>
              <Input placeholder={t('checkin:evening.improveTomorrow')} value={improveTomorrow} onChangeText={setImproveTomorrow} />
            </>
          ) : null}
        </WizardSteps>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingBottom: spacing.xl },
  chipRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
});
