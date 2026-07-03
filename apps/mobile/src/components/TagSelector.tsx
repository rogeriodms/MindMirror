import { View, StyleSheet } from 'react-native';
import type { JournalTag } from '@mindmirror/core';
import { useTranslation } from 'react-i18next';
import { spacing } from '../theme/spacing';
import { Chip } from './Chip';
import { ThemedText } from './ThemedText';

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
      onChange(selected.filter((x) => x !== tag));
    } else {
      onChange([...selected, tag]);
    }
  };

  return (
    <View style={styles.wrap}>
      <ThemedText variant="label" muted>
        {t('journal.tags')}
      </ThemedText>
      <View style={styles.row}>
        {ALL_TAGS.map((tag) => (
          <Chip
            key={tag}
            label={t(`tags.${tag}`)}
            selected={selected.includes(tag)}
            onPress={() => toggle(tag)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
