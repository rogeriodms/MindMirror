import { useState, useCallback, useEffect } from 'react';
import { ScrollView, StyleSheet, Pressable, FlatList } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import type { JournalTag } from '@mindmirror/core';
import { Screen } from '../../src/components/Screen';
import { Input } from '../../src/components/Input';
import { Chip } from '../../src/components/Chip';
import { Card } from '../../src/components/Card';
import { EmptyState } from '../../src/components/EmptyState';
import { ThemedText } from '../../src/components/ThemedText';
import { useApp } from '../../src/providers/AppProvider';
import type { JournalListItem } from '../../src/repositories/journal-repository';
import { semanticSearchJournal } from '../../src/ai/semantic-search';
import { spacing } from '../../src/theme/spacing';

const TAGS: (JournalTag | 'all')[] = [
  'all', 'work', 'family', 'training', 'study', 'financial', 'relationship', 'health', 'leisure', 'other',
];

export default function HistoryScreen() {
  const { t } = useTranslation(['history', 'checkin']);
  const { repos } = useApp();
  const [search, setSearch] = useState('');
  const [tag, setTag] = useState<JournalTag | 'all'>('all');
  const [semanticMode, setSemanticMode] = useState(false);
  const [items, setItems] = useState<JournalListItem[]>([]);

  const load = useCallback(async () => {
    if (!repos) return;
    if (semanticMode && search.trim()) {
      const results = await semanticSearchJournal(search, repos.embeddings, repos.journal, 50);
      let list = results.map((r) => r.entry);
      if (tag !== 'all') list = list.filter((item) => item.tags?.includes(tag));
      setItems(list);
      return;
    }
    const list = await repos.journal.list({
      search: search || undefined,
      tag: tag === 'all' ? undefined : tag,
      limit: 50,
    });
    setItems(list);
  }, [repos, search, tag, semanticMode]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  useEffect(() => {
    const timer = setTimeout(() => { void load(); }, 300);
    return () => clearTimeout(timer);
  }, [search, load]);

  return (
    <Screen title={t('history:title')} showAds>
      <Input
        placeholder={t('history:searchPlaceholder')}
        value={search}
        onChangeText={setSearch}
        onSubmitEditing={() => void load()}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.modeRow} contentContainerStyle={styles.tagsContent}>
        <Chip
          label={t('history:lexicalSearch')}
          selected={!semanticMode}
          onPress={() => setSemanticMode(false)}
        />
        <Chip
          label={t('history:semanticSearch')}
          selected={semanticMode}
          onPress={() => setSemanticMode(true)}
        />
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tags} contentContainerStyle={styles.tagsContent}>
        {TAGS.map((tg) => (
          <Chip
            key={tg}
            label={tg === 'all' ? t('history:allTags') : t(`checkin:tags.${tg}`)}
            selected={tag === tg}
            onPress={() => setTag(tg)}
          />
        ))}
      </ScrollView>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<EmptyState title={t('history:empty')} />}
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push(`/journal/${item.id}`)}>
            <Card style={styles.item}>
              <ThemedText variant="small" muted>{item.date}</ThemedText>
              <ThemedText variant="body" numberOfLines={2}>{item.preview}</ThemedText>
            </Card>
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  modeRow: { maxHeight: 44, marginBottom: spacing.xs },
  tags: { maxHeight: 44, marginVertical: spacing.sm },
  tagsContent: { gap: spacing.sm },
  item: { marginBottom: spacing.sm },
});
