import { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { ThemedText } from '../components/ThemedText';
import { authenticateWithBiometric, hasPin, savePin, verifyPin } from './pin-storage';
import { useTheme } from '../theme';
import { spacing } from '../theme/spacing';

interface PinUnlockProps {
  onUnlocked: () => void;
}

export function PinUnlock({ onUnlocked }: PinUnlockProps) {
  const { t } = useTranslation('security');
  const { colors } = useTheme();
  const [pin, setPin] = useState('');
  const [setupPin, setSetupPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    void hasPin().then((exists) => setNeedsSetup(!exists));
  }, []);

  if (needsSetup === null) return null;

  const tryBiometric = async () => {
    const ok = await authenticateWithBiometric();
    if (ok) onUnlocked();
  };

  const submitSetup = async () => {
    if (setupPin.length < 4) return;
    if (setupPin !== confirm) {
      setError(t('pinMismatch'));
      return;
    }
    await savePin(setupPin);
    onUnlocked();
  };

  const submitUnlock = async () => {
    const ok = await verifyPin(pin);
    if (ok) onUnlocked();
    else setError(t('wrongPin'));
  };

  const pinInputStyle = { textAlign: 'center' as const, fontSize: 20, letterSpacing: 8 };

  return (
    <View style={styles.wrap}>
      <ThemedText variant="title" style={styles.title}>{t('unlockTitle')}</ThemedText>
      {needsSetup ? (
        <>
          <Input secureTextEntry value={setupPin} onChangeText={setSetupPin} placeholder={t('setPin')} keyboardType="number-pad" maxLength={6} style={pinInputStyle} />
          <Input secureTextEntry value={confirm} onChangeText={setConfirm} placeholder={t('confirmPin')} keyboardType="number-pad" maxLength={6} style={pinInputStyle} />
          {error ? <ThemedText variant="body" style={{ color: colors.danger, textAlign: 'center' }}>{error}</ThemedText> : null}
          <Button title={t('setPin')} onPress={submitSetup} />
        </>
      ) : (
        <>
          <Input secureTextEntry value={pin} onChangeText={setPin} placeholder={t('enterPin')} keyboardType="number-pad" maxLength={6} style={pinInputStyle} />
          {error ? <ThemedText variant="body" style={{ color: colors.danger, textAlign: 'center' }}>{error}</ThemedText> : null}
          <Button title={t('unlock')} onPress={submitUnlock} />
          <Button title={t('useBiometric')} onPress={tryBiometric} variant="secondary" />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md, width: '100%', maxWidth: 320 },
  title: { textAlign: 'center' },
});
