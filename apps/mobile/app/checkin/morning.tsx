import { useEffect, useState } from 'react';
import { ScrollView, TextInput, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { ScaleSlider } from '../../src/components/ScaleSlider';
import { WizardSteps } from '../../src/components/WizardSteps';
import { useApp } from '../../src/providers/AppProvider';
import { todayDateString } from '../../src/utils/date';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import type { MorningContent } from '@mindmirror/core';

const STEPS = 3;

export default function MorningCheckinScreen() {
  const { t } = useTranslation(['checkin', 'common']);
  const { repos } = useApp();
  const [step, setStep] = useState(0);
  const [wakeFeeling, setWakeFeeling] = useState(5);
  const [sleepQuality, setSleepQuality] = useState(5);
  const [gratitude, setGratitude] = useState(['', '', '']);
  const [mainGoal, setMainGoal] = useState('');
  const [obstacle, setObstacle] = useState('');
  const [reaction, setReaction] = useState('');

  useEffect(() => {
    if (!repos) return;
    const date = todayDateString();
    void repos.dailyEntries.getByDateAndPeriod(date, 'morning').then((entry) => {
      if (!entry) return;
      const c = entry.content as MorningContent;
      setWakeFeeling(c.wakeFeeling);
      setSleepQuality(c.sleepQuality);
      setGratitude([...(c.gratitude ?? []), '', '', ''].slice(0, 3));
      setMainGoal(c.mainGoal);
      setObstacle(c.possibleObstacle ?? '');
      setReaction(c.plannedReaction ?? '');
    });
  }, [repos]);

  const save = async () => {
    if (!repos || !mainGoal.trim()) return;
    const date = todayDateString();
    const content: MorningContent = {
      wakeFeeling,
      sleepQuality,
      gratitude: gratitude.filter(Boolean),
      mainGoal: mainGoal.trim(),
      possibleObstacle: obstacle.trim() || undefined,
      plannedReaction: reaction.trim() || undefined,
    };
    const entry = await repos.dailyEntries.upsert(date, 'morning', content);
    await repos.dailyGoals.upsert(date, mainGoal.trim());
    await repos.emotionalMetrics.save({
      date,
      mood: wakeFeeling,
      anxiety: 5,
      stress: 5,
      energy: wakeFeeling,
      sleepQuality,
      entryId: entry.id,
    });
    router.back();
  };

  return (
    <Screen title={t('checkin:morning.title')}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <WizardSteps
          step={step}
          totalSteps={STEPS}
          onBack={step > 0 ? () => setStep(step - 1) : undefined}
          onNext={
            step < STEPS - 1
              ? () => setStep(step + 1)
              : save
          }
          nextLabel={step < STEPS - 1 ? t('common:next') : t('common:save')}
          nextDisabled={step === 1 && !mainGoal.trim()}
        >
          {step === 0 ? (
            <>
              <ScaleSlider label={t('checkin:morning.wakeFeeling')} value={wakeFeeling} onChange={setWakeFeeling} />
              <ScaleSlider label={t('checkin:morning.sleepQuality')} value={sleepQuality} onChange={setSleepQuality} />
            </>
          ) : null}
          {step === 1 ? (
            <>
              <TextInput
                style={styles.input}
                placeholder={t('checkin:morning.mainGoal')}
                placeholderTextColor={colors.textMuted}
                value={mainGoal}
                onChangeText={setMainGoal}
              />
              {[0, 1, 2].map((i) => (
                <TextInput
                  key={i}
                  style={styles.input}
                  placeholder={t('checkin:morning.gratitudePlaceholder', { n: i + 1 })}
                  placeholderTextColor={colors.textMuted}
                  value={gratitude[i]}
                  onChangeText={(v) => {
                    const next = [...gratitude];
                    next[i] = v;
                    setGratitude(next);
                  }}
                />
              ))}
            </>
          ) : null}
          {step === 2 ? (
            <>
              <TextInput
                style={styles.input}
                placeholder={t('checkin:morning.possibleObstacle')}
                placeholderTextColor={colors.textMuted}
                value={obstacle}
                onChangeText={setObstacle}
              />
              <TextInput
                style={styles.input}
                placeholder={t('checkin:morning.plannedReaction')}
                placeholderTextColor={colors.textMuted}
                value={reaction}
                onChangeText={setReaction}
              />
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
});
