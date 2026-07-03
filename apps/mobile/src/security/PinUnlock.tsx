import { useEffect, useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '../components/Button';
import { authenticateWithBiometric, hasPin, savePin, verifyPin } from './pin-storage';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

interface PinUnlockProps {
  onUnlocked: () => void;
}

export function PinUnlock({ onUnlocked }: PinUnlockProps) {
  const { t } = useTranslation('security');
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

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{t('unlockTitle')}</Text>
      {needsSetup ? (
        <>
          <TextInput style={styles.input} secureTextEntry value={setupPin} onChangeText={setSetupPin} placeholder={t('setPin')} placeholderTextColor={colors.textMuted} keyboardType="number-pad" maxLength={6} />
          <TextInput style={styles.input} secureTextEntry value={confirm} onChangeText={setConfirm} placeholder={t('confirmPin')} placeholderTextColor={colors.textMuted} keyboardType="number-pad" maxLength={6} />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button title={t('setPin')} onPress={submitSetup} />
        </>
      ) : (
        <>
          <TextInput style={styles.input} secureTextEntry value={pin} onChangeText={setPin} placeholder={t('enterPin')} placeholderTextColor={colors.textMuted} keyboardType="number-pad" maxLength={6} />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button title={t('unlock')} onPress={submitUnlock} />
          <Button title={t('useBiometric')} onPress={tryBiometric} variant="secondary" />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md, width: '100%', maxWidth: 320 },
  title: { color: colors.text, fontSize: 24, fontWeight: '700', textAlign: 'center' },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.md,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    textAlign: 'center',
    fontSize: 20,
    letterSpacing: 8,
  },
  error: { color: colors.danger, textAlign: 'center' },
});
