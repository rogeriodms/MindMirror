import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Alert, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import type { JournalTag } from '@mindmirror/core';
import * as FileSystem from 'expo-file-system/legacy';
import { Audio } from 'expo-av';
import { Screen } from '../../src/components/Screen';
import { Button } from '../../src/components/Button';
import { ThemedText } from '../../src/components/ThemedText';
import { TagSelector } from '../../src/components/TagSelector';
import { Chip } from '../../src/components/Chip';
import { useApp } from '../../src/providers/AppProvider';
import { useConfirmBack } from '../../src/navigation/useConfirmBack';
import { todayDateString, getJournalPeriod } from '../../src/utils/date';
import { i18n } from '../../src/i18n';
import { transcriptionQueue } from '../../src/ai/transcription-queue';
import { safeLog } from '../../src/utils/safe-logger';
import { useTheme } from '../../src/theme';
import { spacing } from '../../src/theme/spacing';

type VoiceState = 'setup' | 'recording' | 'recorded' | 'playing' | 'error';

const MIN_DURATION_SEC = 1;

async function setRecordingMode(): Promise<void> {
  await Audio.setAudioModeAsync({
    allowsRecordingIOS: true,
    playsInSilentModeIOS: true,
    staysActiveInBackground: false,
    shouldDuckAndroid: true,
    playThroughEarpieceAndroid: false,
  });
}

async function setPlaybackMode(): Promise<void> {
  await Audio.setAudioModeAsync({
    allowsRecordingIOS: false,
    playsInSilentModeIOS: true,
    shouldDuckAndroid: true,
    playThroughEarpieceAndroid: false,
  });
}

export default function VoiceJournalScreen() {
  const { t } = useTranslation(['checkin', 'common']);
  const { colors } = useTheme();
  const { repos } = useApp();
  const [state, setState] = useState<VoiceState>('setup');
  const [tags, setTags] = useState<JournalTag[]>([]);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [duration, setDuration] = useState(0);
  const [fileUri, setFileUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordingRef = useRef<Audio.Recording | null>(null);

  const hasRecording =
    state === 'recording' || state === 'recorded' || state === 'playing' || fileUri !== null;
  const hasUnsavedChanges = hasRecording || tags.length > 0;
  const handleBack = useConfirmBack(hasUnsavedChanges);

  useEffect(() => {
    recordingRef.current = recording;
  }, [recording]);

  useEffect(() => {
    return () => {
      void recordingRef.current?.stopAndUnloadAsync().catch(() => {});
      void sound?.unloadAsync().catch(() => {});
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [sound]);

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const reset = async () => {
    clearTimer();
    await recording?.stopAndUnloadAsync().catch(() => {});
    await sound?.unloadAsync().catch(() => {});
    setRecording(null);
    setSound(null);
    setFileUri(null);
    setDuration(0);
    setErrorMsg(null);
    setState('setup');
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
      await setRecordingMode();
      const { recording: rec } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      );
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
      clearTimer();
      const uri = recording.getURI();
      const status = await recording.getStatusAsync();
      await recording.stopAndUnloadAsync();
      const secs =
        'durationMillis' in status && status.durationMillis
          ? Math.max(1, Math.round(status.durationMillis / 1000))
          : Math.max(1, duration);
      setDuration(secs);
      setFileUri(uri);
      setRecording(null);
      setState('recorded');
      await setPlaybackMode();
    } catch {
      setState('error');
      setErrorMsg(t('common:error'));
    }
  };

  const playRecording = async () => {
    if (!fileUri) return;
    try {
      await sound?.unloadAsync();
      await setPlaybackMode();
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
    if (duration < MIN_DURATION_SEC) {
      Alert.alert(t('checkin:voice.tooShort'));
      return;
    }
    setSaving(true);
    try {
      const dir = `${FileSystem.documentDirectory}audio/`;
      await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
      const dest = `${dir}voice-${Date.now()}.m4a`;

      const info = await FileSystem.getInfoAsync(fileUri);
      if (!info.exists) {
        throw new Error('recording file missing');
      }

      if (fileUri.startsWith(FileSystem.documentDirectory ?? '')) {
        await FileSystem.copyAsync({ from: fileUri, to: dest });
      } else {
        await FileSystem.moveAsync({ from: fileUri, to: dest });
      }

      const audio = await repos.audio.create(dest, duration);
      const placeholder = t('checkin:voice.transcriptPending');
      const entry = await repos.journal.create(
        todayDateString(),
        getJournalPeriod(),
        placeholder,
        tags,
        'audio_transcript',
      );
      await repos.audio.linkJournalEntry(audio.id, entry.id);
      transcriptionQueue.enqueue(audio.id, i18n.language);
      safeLog('voice entry saved', { audioId: audio.id, duration, tags });
      router.back();
    } catch {
      setState('error');
      setErrorMsg(t('common:error'));
    } finally {
      setSaving(false);
    }
  };

  const tagsLocked = state !== 'setup' && state !== 'error';

  return (
    <Screen title={t('checkin:voice.title')} showBack onBack={handleBack}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ThemedText variant="body" muted>
          {t('checkin:voice.body')}
        </ThemedText>

        {tagsLocked ? (
          <View style={styles.tagRow}>
            {tags.length === 0 ? (
              <ThemedText variant="caption" muted>
                {t('checkin:voice.noTags')}
              </ThemedText>
            ) : (
              tags.map((tag) => (
                <Chip key={tag} label={t(`checkin:tags.${tag}`)} selected />
              ))
            )}
          </View>
        ) : (
          <>
            <ThemedText variant="label">{t('checkin:voice.tagsHint')}</ThemedText>
            <TagSelector selected={tags} onChange={setTags} />
          </>
        )}

        <View style={[styles.statusBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <ThemedText variant="subtitle">
            {state === 'recording'
              ? t('checkin:voice.recording')
              : t('checkin:voice.duration', { seconds: duration })}
          </ThemedText>
          {state === 'playing' ? (
            <ThemedText variant="body" style={{ color: colors.primary }}>
              {t('checkin:voice.playing')}
            </ThemedText>
          ) : null}
          {errorMsg ? (
            <ThemedText variant="body" style={{ color: colors.danger }}>
              {errorMsg}
            </ThemedText>
          ) : null}
        </View>

        {state === 'setup' || state === 'error' ? (
          <Button title={t('checkin:voice.start')} onPress={startRecording} />
        ) : null}
        {state === 'recording' ? (
          <Button title={t('checkin:voice.stop')} onPress={stopRecording} variant="secondary" />
        ) : null}
        {state === 'recorded' || state === 'playing' ? (
          <>
            <Button
              title={t('checkin:voice.play')}
              onPress={playRecording}
              variant="secondary"
              disabled={state === 'playing'}
            />
            <Button title={t('checkin:voice.rerecord')} onPress={reset} variant="secondary" />
            <Button
              title={t('common:save')}
              onPress={save}
              disabled={saving || duration < MIN_DURATION_SEC}
            />
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.md, paddingBottom: spacing.xl },
  statusBox: {
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    gap: spacing.sm,
  },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
