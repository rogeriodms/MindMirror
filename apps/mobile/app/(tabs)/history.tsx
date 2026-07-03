import { useState, useCallback, useEffect } from 'react';
import { ScrollView, TextInput, Text, StyleSheet, Pressable, FlatList } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import type { JournalTag } from '@mindmirror/core';
import { Screen } from '../../src/components/Screen';
import { useApp } from '../../src/providers/AppProvider';
import type { JournalListItem } from '../../src/repositories/journal-repository';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';

const TAGS: (JournalTag | 'all')[] = [
  'all', 'work', 'family', 'training', 'study', 'financial', 'relationship', 'health', 'leisure', 'other',
];

export default function HistoryScreen() {
  const { t } = useTranslation(['history', 'checkin']);
  const { repos } = useApp();
  const [search, setSearch] = useState('');
  const [tag, setTag] = useState<JournalTag | 'all'>('all');
  const [items, setItems] = useState<JournalListItem[]>([]);

  const load = useCallback(async () => {
    if (!repos) return;
    const list = await repos.journal.list({
      search: search || undefined,
      tag: tag === 'all' ? undefined : tag,
      limit: 50,
    });
    setItems(list);
  }, [repos, search, tag]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  useEffect(() => {
    const timer = setTimeout(() => { void load(); }, 300);
    return () => clearTimeout(timer);
  }, [search, load]);

  return (
    <Screen title={t('history:title')}>
      <TextInput
        style={styles.search}
        placeholder={t('history:searchPlaceholder')}
        placeholderTextColor={colors.textMuted}
        value={search}
        onChangeText={setSearch}
        onSubmitEditing={() => void load()}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tags}>
        {TAGS.map((tg) => (
          <Pressable key={tg} onPress={() => setTag(tg)} style={[styles.chip, tag === tg && styles.chipActive]}>
            <Text style={styles.chipText}>{tg === 'all' ? t('history:allTags') : t(`checkin:tags.${tg}`)}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>{t('history:empty')}</Text>}
        renderItem={({ item }) => (
          <Pressable style={styles.item} onPress={() => router.push(`/journal/${item.id}`)}>
            <Text style={styles.itemDate}>{item.date}</Text>
            <Text style={styles.itemPreview} numberOfLines={2}>{item.preview}</Text>
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.md,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tags: { maxHeight: 44, marginVertical: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 16,
    backgroundColor: colors.surfaceElevated,
    marginRight: spacing.sm,
  },
  chipActive: { backgroundColor: colors.primary },
  chipText: { color: colors.text, fontSize: 13 },
  item: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemDate: { color: colors.textMuted, fontSize: 12 },
  itemPreview: { color: colors.text, marginTop: spacing.xs },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl },
});
