import { useEffect, useState } from 'react';
import { ScrollView, TextInput, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import type { JournalTag } from '@mindmirror/core';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { TagSelector } from '../../src/components/TagSelector';
import { useApp } from '../../src/providers/AppProvider';
import { todayDateString, getJournalPeriod } from '../../src/utils/date';
import { checkEntrySafety, navigateToCrisisScreen } from '../../src/features/safety-check';
import { analysisQueue } from '../../src/ai/analysis-queue';
import { i18n } from '../../src/i18n';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';

export default function NewJournalScreen() {
  const { t } = useTranslation(['checkin', 'common']);
  const { repos, settings } = useApp();
  const [body, setBody] = useState('');
  const [tags, setTags] = useState<JournalTag[]>([]);
  const [insight, setInsight] = useState<string | null>(null);

  const save = async () => {
    if (!repos || !body.trim()) return;
    const safety = checkEntrySafety(body, i18n.language);
    if (!safety.allowed) {
      if (safety.crisis) navigateToCrisisScreen();
      return;
    }
    const entry = await repos.journal.create(todayDateString(), getJournalPeriod(), body.trim(), tags);
    if (settings?.aiMode !== 'disabled') {
      analysisQueue.enqueue(entry.id, body.trim(), i18n.language);
    }
    router.back();
  };

  useEffect(() => {
    return analysisQueue.onComplete((_job, result) => {
      if (result) setInsight(result.summary);
    });
  }, []);

  return (
    <Screen title={t('checkin:journal.title')}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <TextInput
          style={styles.input}
          placeholder={t('checkin:journal.placeholder')}
          placeholderTextColor={colors.textMuted}
          value={body}
          onChangeText={setBody}
          multiline
          numberOfLines={8}
          textAlignVertical="top"
        />
        <TagSelector selected={tags} onChange={setTags} />
        {insight ? <Text style={styles.insight}>{insight}</Text> : null}
        <Button title={t('common:save')} onPress={save} disabled={!body.trim()} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.md, paddingBottom: spacing.xl },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.md,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 160,
  },
  insight: { color: colors.primary, fontSize: 14, fontStyle: 'italic' },
});
