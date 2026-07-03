import { useEffect, useState } from 'react';
import { ScrollView, TextInput, View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import type { GoalStatus, EveningContent } from '@mindmirror/core';
import { Screen } from '../../src/components/Screen';
import { ScaleSlider } from '../../src/components/ScaleSlider';
import { WizardSteps } from '../../src/components/WizardSteps';
import { useApp } from '../../src/providers/AppProvider';
import { todayDateString } from '../../src/utils/date';
import { colors } from '../../src/theme/colors';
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
    <Screen title={t('checkin:evening.title')}>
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
              <TextInput style={styles.input} placeholder={t('checkin:evening.biggestWin')} placeholderTextColor={colors.textMuted} value={biggestWin} onChangeText={setBiggestWin} />
              <TextInput style={styles.input} placeholder={t('checkin:evening.biggestMistake')} placeholderTextColor={colors.textMuted} value={biggestMistake} onChangeText={setBiggestMistake} />
              <TextInput style={styles.input} placeholder={t('checkin:evening.learned')} placeholderTextColor={colors.textMuted} value={learned} onChangeText={setLearned} />
            </>
          ) : null}
          {step === 2 ? (
            <>
              <Text style={styles.label}>{t('checkin:evening.goalStatus')}</Text>
              <View style={styles.row}>
                {GOAL_STATUSES.map((s) => (
                  <Pressable key={s} onPress={() => setGoalStatus(s)} style={[styles.chip, goalStatus === s && styles.chipActive]}>
                    <Text style={styles.chipText}>{t(`checkin:goalStatus.${s}`)}</Text>
                  </Pressable>
                ))}
              </View>
              <TextInput style={styles.input} placeholder={t('checkin:evening.improveTomorrow')} placeholderTextColor={colors.textMuted} value={improveTomorrow} onChangeText={setImproveTomorrow} />
            </>
          ) : null}
        </WizardSteps>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingBottom: spacing.xl },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.md,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: { color: colors.textMuted },
  row: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 16, backgroundColor: colors.surfaceElevated },
  chipActive: { backgroundColor: colors.primary },
  chipText: { color: colors.text, fontSize: 13 },
});
