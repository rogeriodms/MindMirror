import { useState, useCallback, useEffect } from 'react';
import { ScrollView, StyleSheet, Pressable, FlatList, Alert, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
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
import { useTheme } from '../../src/theme';
import { spacing } from '../../src/theme/spacing';

const TAGS: (JournalTag | 'all')[] = [
  'all', 'work', 'family', 'training', 'study', 'financial', 'relationship', 'health', 'leisure', 'other',
];

export default function HistoryScreen() {
  const { t } = useTranslation(['history', 'checkin', 'common']);
  const { colors } = useTheme();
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

  const confirmDelete = (item: JournalListItem) => {
    Alert.alert(t('history:deleteTitle'), t('history:deleteConfirm'), [
      { text: t('common:cancel'), style: 'cancel' },
      {
        text: t('common:delete'),
        style: 'destructive',
        onPress: () => {
          void (async () => {
            if (!repos) return;
            await repos.journal.delete(item.id);
            setItems((prev) => prev.filter((entry) => entry.id !== item.id));
          })();
        },
      },
    ]);
  };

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
          <Card style={styles.item}>
            <Pressable style={styles.itemContent} onPress={() => router.push(`/journal/${item.id}`)}>
              <ThemedText variant="small" muted>{item.date}</ThemedText>
              <ThemedText variant="body" numberOfLines={2}>{item.preview}</ThemedText>
            </Pressable>
            <Pressable
              onPress={() => confirmDelete(item)}
              style={styles.deleteBtn}
              accessibilityLabel={t('common:delete')}
              hitSlop={8}
            >
              <Ionicons name="trash-outline" size={22} color={colors.danger} />
            </Pressable>
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  modeRow: { maxHeight: 44, marginBottom: spacing.xs },
  tags: { maxHeight: 44, marginVertical: spacing.sm },
  tagsContent: { gap: spacing.sm },
  item: {
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  itemContent: { flex: 1, gap: spacing.xs },
  deleteBtn: { padding: spacing.xs },
});
