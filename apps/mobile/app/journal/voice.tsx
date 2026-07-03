import { useEffect, useRef, useState } from 'react';
import { Text, StyleSheet, Alert, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import * as FileSystem from 'expo-file-system';
import { Audio } from 'expo-av';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { useApp } from '../../src/providers/AppProvider';
import { todayDateString, getJournalPeriod } from '../../src/utils/date';
import { i18n } from '../../src/i18n';
import { transcriptionQueue } from '../../src/ai/transcription-queue';
import { safeLog } from '../../src/utils/safe-logger';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';

type VoiceState = 'idle' | 'recording' | 'recorded' | 'playing' | 'error';

export default function VoiceJournalScreen() {
  const { t } = useTranslation(['checkin', 'common']);
  const { repos } = useApp();
  const [state, setState] = useState<VoiceState>('idle');
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [duration, setDuration] = useState(0);
  const [fileUri, setFileUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      void recording?.stopAndUnloadAsync();
      void sound?.unloadAsync();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [recording, sound]);

  const reset = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    await recording?.stopAndUnloadAsync().catch(() => {});
    await sound?.unloadAsync().catch(() => {});
    setRecording(null);
    setSound(null);
    setFileUri(null);
    setDuration(0);
    setErrorMsg(null);
    setState('idle');
  };

  const startRecording = async () => {
    try {
      setErrorMsg(null);
      const perm = await Audio.requestPermissionsAsync();
      if (!perm.granted) {
        setState('error');
        setErrorMsg(t('checkin:voice.permissionDenied'));
        return;
      }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording: rec } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      setRecording(rec);
      setDuration(0);
      setFileUri(null);
      setState('recording');
      timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000);
    } catch {
      setState('error');
      setErrorMsg(t('common:error'));
    }
  };

  const stopRecording = async () => {
    if (!recording) return;
    try {
      if (timerRef.current) clearInterval(timerRef.current);
      await recording.stopAndUnloadAsync();
      const status = await recording.getStatusAsync();
      const secs = 'durationMillis' in status ? Math.round(status.durationMillis / 1000) : duration;
      setDuration(secs);
      setFileUri(recording.getURI());
      setRecording(null);
      setState('recorded');
    } catch {
      setState('error');
      setErrorMsg(t('common:error'));
    }
  };

  const playRecording = async () => {
    if (!fileUri) return;
    try {
      await sound?.unloadAsync();
      const { sound: s } = await Audio.Sound.createAsync({ uri: fileUri });
      setSound(s);
      setState('playing');
      s.setOnPlaybackStatusUpdate((status) => {
        if ('didJustFinish' in status && status.didJustFinish) {
          setState('recorded');
        }
      });
      await s.playAsync();
    } catch {
      setState('error');
      setErrorMsg(t('checkin:voice.playbackError'));
    }
  };

  const save = async () => {
    if (!repos || !fileUri) {
      Alert.alert(t('checkin:voice.noRecording'));
      return;
    }
    setSaving(true);
    try {
      const dir = `${FileSystem.documentDirectory}audio/`;
      await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
      const dest = `${dir}voice-${Date.now()}.m4a`;
      await FileSystem.moveAsync({ from: fileUri, to: dest });
      const audio = await repos.audio.create(dest, duration);
      const placeholder = t('checkin:voice.transcriptPending');
      const entry = await repos.journal.create(
        todayDateString(),
        getJournalPeriod(),
        placeholder,
        [],
        'audio_transcript',
      );
      await repos.audio.linkJournalEntry(audio.id, entry.id);
      transcriptionQueue.enqueue(audio.id, i18n.language);
      safeLog('voice entry saved', { audioId: audio.id, duration });
      router.back();
    } catch {
      setState('error');
      setErrorMsg(t('common:error'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen title={t('checkin:voice.title')}>
      <Text style={styles.body}>{t('checkin:voice.body')}</Text>
      <View style={styles.statusBox}>
        <Text style={styles.duration}>
          {state === 'recording'
            ? t('checkin:voice.recording')
            : t('checkin:voice.duration', { seconds: duration })}
        </Text>
        {state === 'playing' ? <Text style={styles.playing}>{t('checkin:voice.playing')}</Text> : null}
        {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}
      </View>

      {state === 'idle' || state === 'error' ? (
        <Button title={t('checkin:voice.start')} onPress={startRecording} />
      ) : null}
      {state === 'recording' ? (
        <Button title={t('checkin:voice.stop')} onPress={stopRecording} variant="secondary" />
      ) : null}
      {state === 'recorded' || state === 'playing' ? (
        <>
          <Button title={t('checkin:voice.play')} onPress={playRecording} variant="secondary" disabled={state === 'playing'} />
          <Button title={t('checkin:voice.rerecord')} onPress={reset} variant="secondary" />
          <Button title={t('common:save')} onPress={save} disabled={saving} />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { color: colors.textMuted, lineHeight: 22, marginBottom: spacing.lg },
  statusBox: { marginBottom: spacing.lg, gap: spacing.sm },
  duration: { color: colors.text, fontSize: 18, fontWeight: '600' },
  playing: { color: colors.primary, fontSize: 14 },
  error: { color: colors.danger, fontSize: 14 },
});
