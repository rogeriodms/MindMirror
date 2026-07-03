import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import type { JournalEntry, JournalTag } from '@mindmirror/core';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { ThemedText } from '../../src/components/ThemedText';
import { TagSelector } from '../../src/components/TagSelector';
import { useApp } from '../../src/providers/AppProvider';
import { isSameDay } from '../../src/utils/date';
import { useTheme } from '../../src/theme';
import { spacing } from '../../src/theme/spacing';

export default function JournalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation(['checkin', 'common', 'history']);
  const { colors } = useTheme();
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

  const confirmDelete = () => {
    if (!repos || !entry) return;
    Alert.alert(t('history:deleteTitle'), t('history:deleteConfirm'), [
      { text: t('common:cancel'), style: 'cancel' },
      {
        text: t('common:delete'),
        style: 'destructive',
        onPress: () => {
          void (async () => {
            await repos.journal.delete(entry.id);
            router.back();
          })();
        },
      },
    ]);
  };

  if (!entry) {
    return (
      <Screen showBack onBack={() => router.back()}>
        <ThemedText muted>{t('common:loading')}</ThemedText>
      </Screen>
    );
  }

  const canEdit = isSameDay(entry.date);

  return (
    <Screen showBack onBack={() => router.back()}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ThemedText variant="small" muted>{entry.date}</ThemedText>
        {editing ? (
          <>
            <Input value={body} onChangeText={setBody} multiline textAlignVertical="top" />
            <TagSelector selected={tags} onChange={setTags} />
            <Button title={t('common:save')} onPress={save} />
            <Button title={t('common:cancel')} onPress={() => setEditing(false)} variant="secondary" />
          </>
        ) : (
          <>
            <ThemedText variant="body">{entry.body}</ThemedText>
            <ThemedText variant="label" style={{ color: colors.primary }}>
              {entry.tags.map((tag) => t(`checkin:tags.${tag}`)).join(' · ')}
            </ThemedText>
            {canEdit ? <Button title={t('common:edit')} onPress={() => setEditing(true)} variant="secondary" /> : null}
            <Button title={t('common:delete')} onPress={confirmDelete} variant="danger" />
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.md },
});
