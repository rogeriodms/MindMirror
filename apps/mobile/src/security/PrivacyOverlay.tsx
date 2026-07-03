import { useEffect, useState, type ReactNode } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useApp } from '../providers/AppProvider';
import { useTheme } from '../theme';
import { ThemedText } from '../components/ThemedText';

interface PrivacyOverlayProps {
  children: ReactNode;
}

export function PrivacyOverlay({ children }: PrivacyOverlayProps) {
  const { t } = useTranslation('security');
  const { settings } = useApp();
  const { colors } = useTheme();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      setHidden(state !== 'active' && !!settings?.biometricLock);
    });
    return () => sub.remove();
  }, [settings?.biometricLock]);

  return (
    <View style={styles.wrap}>
      {children}
      {hidden ? (
        <View style={[styles.overlay, { backgroundColor: colors.background }]}>
          <ThemedText variant="body" muted>
            {t('privacyOverlay')}
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
});
