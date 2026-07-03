import { View, StyleSheet, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { spacing } from '../theme/spacing';
import { AppHeader } from './AppHeader';
import { AdBannerSlot } from '../ads/AdBannerSlot';

interface ScreenProps extends ViewProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  headerRight?: React.ReactNode;
  showAds?: boolean;
  children: React.ReactNode;
}

export function Screen({
  title,
  showBack,
  onBack,
  headerRight,
  showAds = false,
  children,
  style,
  ...rest
}: ScreenProps) {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <View style={[styles.container, style]} {...rest}>
        {(title || showBack) && (
          <AppHeader title={title} showBack={showBack} onBack={onBack} headerRight={headerRight} />
        )}
        <View style={styles.content}>{children}</View>
        {showAds ? <AdBannerSlot /> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  content: { flex: 1, gap: spacing.md },
});
