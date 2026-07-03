import { View, Text, Pressable, StyleSheet } from 'react-native';
import type { JournalTag } from '@mindmirror/core';
import { useTranslation } from 'react-i18next';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

const ALL_TAGS: JournalTag[] = [
  'work', 'family', 'training', 'study', 'financial',
  'relationship', 'health', 'leisure', 'other',
];

interface TagSelectorProps {
  selected: JournalTag[];
  onChange: (tags: JournalTag[]) => void;
}

export function TagSelector({ selected, onChange }: TagSelectorProps) {
  const { t } = useTranslation('checkin');

  const toggle = (tag: JournalTag) => {
    if (selected.includes(tag)) {
      onChange(selected.filter((t) => t !== tag));
    } else {
      onChange([...selected, tag]);
    }
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{t('journal.tags')}</Text>
      <View style={styles.row}>
        {ALL_TAGS.map((tag) => (
          <Pressable
            key={tag}
            onPress={() => toggle(tag)}
            style={[styles.chip, selected.includes(tag) && styles.chipActive]}
          >
            <Text style={[styles.chipText, selected.includes(tag) && styles.chipTextActive]}>
              {t(`tags.${tag}`)}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  label: { color: colors.textMuted, fontSize: 14 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textMuted, fontSize: 13 },
  chipTextActive: { color: '#fff', fontWeight: '600' },
});
