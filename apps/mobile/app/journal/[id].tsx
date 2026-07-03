import { useEffect, useState } from 'react';
import { ScrollView, TextInput, Text, StyleSheet, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import type { JournalEntry, JournalTag } from '@mindmirror/core';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { TagSelector } from '../../src/components/TagSelector';
import { useApp } from '../../src/providers/AppProvider';
import { isSameDay } from '../../src/utils/date';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';

export default function JournalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation(['checkin', 'common']);
  const { repos } = useApp();
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState('');
  const [tags, setTags] = useState<JournalTag[]>([]);

  useEffect(() => {
    if (!repos || !id) return;
    void repos.journal.getById(id).then((e) => {
      if (e) {
        setEntry(e);
        setBody(e.body);
        setTags(e.tags);
      }
    });
  }, [repos, id]);

  const save = async () => {
    if (!repos || !entry || !isSameDay(entry.date)) return;
    await repos.journal.update(entry.id, body.trim(), tags);
    Alert.alert(t('common:save'));
    setEditing(false);
    const updated = await repos.journal.getById(entry.id);
    if (updated) setEntry(updated);
  };

  if (!entry) return <Screen><Text style={styles.muted}>{t('common:loading')}</Text></Screen>;

  const canEdit = isSameDay(entry.date);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.date}>{entry.date}</Text>
        {editing ? (
          <>
            <TextInput style={styles.input} value={body} onChangeText={setBody} multiline textAlignVertical="top" />
            <TagSelector selected={tags} onChange={setTags} />
            <Button title={t('common:save')} onPress={save} />
            <Button title={t('common:cancel')} onPress={() => setEditing(false)} variant="secondary" />
          </>
        ) : (
          <>
            <Text style={styles.body}>{entry.body}</Text>
            <Text style={styles.tags}>{entry.tags.map((tag) => t(`checkin:tags.${tag}`)).join(' · ')}</Text>
            {canEdit ? <Button title={t('common:edit')} onPress={() => setEditing(true)} variant="secondary" /> : null}
            <Button title={t('common:back')} onPress={() => router.back()} variant="secondary" />
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.md },
  date: { color: colors.textMuted },
  body: { color: colors.text, fontSize: 16, lineHeight: 24 },
  input: { backgroundColor: colors.surface, borderRadius: 10, padding: spacing.md, color: colors.text, minHeight: 120, borderWidth: 1, borderColor: colors.border },
  tags: { color: colors.primary, fontSize: 13 },
  muted: { color: colors.textMuted },
});
