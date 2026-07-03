import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import { colors } from '../../src/theme/colors';

export default function TabsLayout() {
  const { t } = useTranslation('home');

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('nav.home'), tabBarIcon: () => <Text>🏠</Text> }} />
      <Tabs.Screen name="history" options={{ title: t('nav.history'), tabBarIcon: () => <Text>📋</Text> }} />
      <Tabs.Screen name="dashboard" options={{ title: t('nav.dashboard'), tabBarIcon: () => <Text>📈</Text> }} />
      <Tabs.Screen name="settings" options={{ title: t('nav.settings'), tabBarIcon: () => <Text>⚙️</Text> }} />
    </Tabs>
  );
}
