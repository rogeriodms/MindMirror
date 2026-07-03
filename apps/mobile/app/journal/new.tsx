import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import type { JournalTag } from '@mindmirror/core';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { ThemedText } from '../../src/components/ThemedText';
import { TagSelector } from '../../src/components/TagSelector';
import { useApp } from '../../src/providers/AppProvider';
import { useConfirmBack } from '../../src/navigation/useConfirmBack';
import { todayDateString, getJournalPeriod } from '../../src/utils/date';
import { checkEntrySafety, navigateToCrisisScreen } from '../../src/features/safety-check';
import { analysisQueue } from '../../src/ai/analysis-queue';
import { embeddingQueue } from '../../src/ai/embedding-queue';
import { i18n } from '../../src/i18n';
import { useTheme } from '../../src/theme';
import { spacing } from '../../src/theme/spacing';

export default function NewJournalScreen() {
  const { t } = useTranslation(['checkin', 'common']);
  const { colors } = useTheme();
  const { repos } = useApp();
  const [body, setBody] = useState('');
  const [tags, setTags] = useState<JournalTag[]>([]);
  const [insight, setInsight] = useState<string | null>(null);

  const hasUnsavedChanges = body.trim().length > 0 || tags.length > 0;
  const handleBack = useConfirmBack(hasUnsavedChanges);

  const save = async () => {
    if (!repos || !body.trim()) return;
    const safety = checkEntrySafety(body, i18n.language);
    if (!safety.allowed) {
      if (safety.crisis) navigateToCrisisScreen();
      return;
    }
    const entry = await repos.journal.create(todayDateString(), getJournalPeriod(), body.trim(), tags);
    analysisQueue.enqueue(entry.id, body.trim(), i18n.language);
    embeddingQueue.enqueue('journal', entry.id, body.trim());
    router.back();
  };

  useEffect(() => {
    return analysisQueue.onComplete((_job, result) => {
      if (result) setInsight(result.summary);
    });
  }, []);

  return (
    <Screen title={t('checkin:journal.title')} showBack onBack={handleBack}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Input
          placeholder={t('checkin:journal.placeholder')}
          value={body}
          onChangeText={setBody}
          multiline
          numberOfLines={8}
          textAlignVertical="top"
          style={styles.input}
        />
        <TagSelector selected={tags} onChange={setTags} />
        {insight ? (
          <ThemedText variant="body" style={{ color: colors.primary, fontStyle: 'italic' }}>{insight}</ThemedText>
        ) : null}
        <Button title={t('common:save')} onPress={save} disabled={!body.trim()} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.md, paddingBottom: spacing.xl },
  input: { minHeight: 160 },
});
