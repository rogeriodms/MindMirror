import { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useApp } from '../providers/AppProvider';
import { authenticateWithBiometric, hasPin } from './pin-storage';
import { PinUnlock } from './PinUnlock';
import { Button } from '../components/Button';
import { useTheme } from '../theme';

interface BiometricGateProps {
  children: React.ReactNode;
}

export function BiometricGate({ children }: BiometricGateProps) {
  const { t } = useTranslation('security');
  const { colors } = useTheme();
  const { settings } = useApp();
  const [unlocked, setUnlocked] = useState(false);
  const [checking, setChecking] = useState(true);
  const [pinExists, setPinExists] = useState(false);

  useEffect(() => {
    (async () => {
      if (!settings?.biometricLock) {
        setUnlocked(true);
        setChecking(false);
        return;
      }
      const exists = await hasPin();
      setPinExists(exists);
      if (exists) {
        setChecking(false);
        return;
      }
      const ok = await authenticateWithBiometric();
      setUnlocked(ok);
      setChecking(false);
    })();
  }, [settings?.biometricLock]);

  if (checking) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!settings?.biometricLock || unlocked) {
    return <>{children}</>;
  }

  return (
    <View style={[styles.center, { backgroundColor: colors.background }]}>
      {pinExists ? (
        <PinUnlock onUnlocked={() => setUnlocked(true)} />
      ) : (
        <>
          <Button
            title={t('useBiometric')}
            onPress={async () => {
              const ok = await authenticateWithBiometric();
              if (ok) setUnlocked(true);
            }}
          />
          <PinUnlock onUnlocked={() => setUnlocked(true)} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    padding: 24,
  },
});
