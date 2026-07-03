import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { ScaleSlider } from '../../src/components/ScaleSlider';
import { useApp } from '../../src/providers/AppProvider';
import { todayDateString } from '../../src/utils/date';
import { spacing } from '../../src/theme/spacing';

export default function QuickCheckinScreen() {
  const { t } = useTranslation(['checkin', 'common']);
  const { repos } = useApp();
  const [mood, setMood] = useState(5);

  const save = async () => {
    if (!repos) return;
    const date = todayDateString();
    await repos.emotionalMetrics.save({
      date,
      mood,
      anxiety: 5,
      stress: 5,
      energy: mood,
    });
    router.back();
  };

  return (
    <Screen title={t('checkin:quick.title')} showBack onBack={() => router.back()}>
      <ScaleSlider label={t('checkin:quick.mood')} value={mood} onChange={setMood} />
      <Button title={t('common:save')} onPress={save} style={styles.btn} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  btn: { marginTop: 'auto' },
});
