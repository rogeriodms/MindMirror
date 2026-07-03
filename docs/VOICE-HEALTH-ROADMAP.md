# Voz e Saúde — Próxima Integração

## Voz local (Fase 8)

### Escopo inicial (implementado)
- Tela `app/journal/voice.tsx` para gravação
- Repositório `AudioRepository` + tabela `audio_entries` (migration v2)
- Salvar arquivo em `FileSystem.documentDirectory/audio/`
- Entrada vinculada como `journal_entry` tipo `audio_transcript` (transcrição pendente)
- Transcrição: Whisper.cpp em fase posterior

### Transcrição (implementado — Android dev client)

- `whisper.rn` + modelo `ggml-base-q5_1.bin` (download em Configurações)
- `WhisperTranscriber` → `transcription-queue` → análise + embedding automáticos
- Expo Go: `MockTranscriber` (mensagem informativa)

### Dependências
- `expo-av` para gravação
- `whisper.rn` (prebuild Android)

## Smartwatch / Saúde (Fase 9)

### Escopo inicial (implementado)
- Adapter `HealthBridge` em [apps/mobile/src/health/health-bridge.ts](../apps/mobile/src/health/health-bridge.ts)
- `HealthSnapshotsRepository` + sync via `syncHealthData()` no dashboard
- Mock ativo para desenvolvimento
- Android: Health Connect primeiro
- iOS: HealthKit depois

### Dados alvo
- Sono → `health_snapshots.sleep_hours`
- Passos → `health_snapshots.steps`
- Treinos → `health_snapshots.workouts`

### Correlações determinísticas
- Sono < 6h × ansiedade
- Treino × humor
- Passos × energia
