import { Stack } from 'expo-router';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { I18nextProvider } from 'react-i18next';
import { AppProvider, useApp } from '../src/providers/AppProvider';
import { BiometricGate } from '../src/security/BiometricGate';
import { PrivacyOverlay } from '../src/security/PrivacyOverlay';
import { ThemedAppShell } from '../src/theme/ThemedAppShell';
import { useTheme } from '../src/theme';
import { i18n } from '../src/i18n';

function RootNavigator() {
  const { ready } = useApp();
  const { colors } = useTheme();

  if (!ready) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <BiometricGate>
      <PrivacyOverlay>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="checkin/morning" options={{ presentation: 'modal' }} />
          <Stack.Screen name="checkin/evening" options={{ presentation: 'modal' }} />
          <Stack.Screen name="checkin/quick" options={{ presentation: 'modal' }} />
          <Stack.Screen name="checkin/detail" />
          <Stack.Screen name="journal/new" options={{ presentation: 'modal' }} />
          <Stack.Screen name="journal/voice" options={{ presentation: 'modal' }} />
          <Stack.Screen name="journal/[id]" />
          <Stack.Screen name="crisis" options={{ presentation: 'modal' }} />
        </Stack>
      </PrivacyOverlay>
    </BiometricGate>
  );
}

function ThemedRoot() {
  return (
    <ThemedAppShell>
      <RootNavigator />
    </ThemedAppShell>
  );
}

export default function RootLayout() {
  return (
    <I18nextProvider i18n={i18n}>
      <AppProvider>
        <ThemedRoot />
      </AppProvider>
    </I18nextProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
