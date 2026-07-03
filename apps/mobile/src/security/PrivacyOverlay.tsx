import { useEffect, useState, type ReactNode } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useApp } from '../providers/AppProvider';
import { colors } from '../theme/colors';

interface PrivacyOverlayProps {
  children: ReactNode;
}

export function PrivacyOverlay({ children }: PrivacyOverlayProps) {
  const { t } = useTranslation('security');
  const { settings } = useApp();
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
        <View style={styles.overlay}>
          <Text style={styles.text}>{t('privacyOverlay')}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  text: { color: colors.textMuted, fontSize: 16 },
});
