import { useEffect } from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useApp } from '../src/providers/AppProvider';
import { useTheme } from '../src/theme';

export default function IndexRedirect() {
  const { ready, settings } = useApp();
  const { colors } = useTheme();

  useEffect(() => {
    if (!ready || !settings) return;
    if (!settings.onboardingCompleted) {
      router.replace('/onboarding/welcome');
    } else {
      router.replace('/(tabs)');
    }
  }, [ready, settings]);

  return (
    <View style={[styles.center, { backgroundColor: colors.background }]}>
      <ActivityIndicator color={colors.primary} size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
