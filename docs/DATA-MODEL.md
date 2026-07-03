# Modelo de dados — MindMirror

Banco local SQLite criptografado. Todas as entidades usam UUID v4 como chave primária e timestamps ISO 8601.

## Diagrama entidade-relacionamento

```mermaid
erDiagram
    DailyEntry ||--o{ EmotionalMetrics : has
    DailyEntry ||--o| DailyGoal : tracks
    JournalEntry ||--o{ JournalTag : tagged
    JournalEntry ||--o| AudioEntry : may_have
    JournalEntry ||--o| PhotoEntry : may_have
    JournalEntry ||--o{ EntryEmbedding : embedded
    HealthSnapshot ||--|| DailyEntry : correlates
    Insight ||--o| DailyEntry : references
    Summary ||--o{ Insight : contains
    ConsolidatedMemory ||--o{ Insight : feeds
    NotificationConfig ||--|| UserSettings : part_of

    DailyEntry {
        uuid id PK
        date date
        string period
        json content
        datetime created_at
        datetime updated_at
    }

    EmotionalMetrics {
        uuid id PK
        uuid entry_id FK
        int mood
        int anxiety
        int stress
        int energy
        int sleep_quality
        string source
    }

    JournalEntry {
        uuid id PK
        date date
        string period
        text body
        datetime created_at
    }

    HealthSnapshot {
        uuid id PK
        date date
        float sleep_hours
        int steps
        int active_minutes
        int resting_hr
        string source
    }

    Insight {
        uuid id PK
        string type
        text content
        float confidence
        json evidence
        datetime created_at
    }

    Summary {
        uuid id PK
        string period_type
        date period_start
        date period_end
        text content
        json indices
    }

    ConsolidatedMemory {
        uuid id PK
        string memory_type
        text content
        json metadata
        datetime consolidated_at
    }
```

## Entidades

### 1. `daily_entries`

Registros estruturados de manhã e noite.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | TEXT PK | UUID |
| `date` | TEXT | YYYY-MM-DD |
| `period` | TEXT | `morning` \| `evening` |
| `content` | TEXT (JSON) | Campos do check-in |
| `created_at` | TEXT | ISO 8601 |
| `updated_at` | TEXT | ISO 8601 |

**Índices:** `(date, period)` UNIQUE

**`content` manhã:**
```json
{
  "wakeFeeling": 7,
  "sleepQuality": 6,
  "gratitude": ["família", "saúde", "trabalho"],
  "mainGoal": "Finalizar relatório",
  "possibleObstacle": "Reunião longa",
  "plannedReaction": "Pausar 5 min se irritar"
}
```

**`content` noite:**
```json
{
  "dayRating": 6,
  "biggestWin": "Entreguei o relatório",
  "biggestMistake": "Procrastinei de manhã",
  "learned": "Começar cedo funciona melhor",
  "improveTomorrow": "Bloquear manhã sem reuniões"
}
```

### 2. `emotional_metrics`

Métricas numéricas extraídas de check-ins, smartwatch ou análise de áudio.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | TEXT PK | UUID |
| `entry_id` | TEXT FK | Referência opcional |
| `date` | TEXT | YYYY-MM-DD |
| `mood` | INTEGER | 0–10 |
| `anxiety` | INTEGER | 0–10 |
| `stress` | INTEGER | 0–10 |
| `energy` | INTEGER | 0–10 |
| `sleep_quality` | INTEGER | 0–10, nullable |
| `source` | TEXT | `manual` \| `watch` \| `audio_analysis` |
| `recorded_at` | TEXT | ISO 8601 |

**Índices:** `(date)`, `(entry_id)`

### 3. `daily_goals`

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | TEXT PK | UUID |
| `date` | TEXT | YYYY-MM-DD |
| `text` | TEXT | Objetivo |
| `status` | TEXT | `pending` \| `done` \| `partial` \| `not_done` |
| `created_at` | TEXT | ISO 8601 |
| `updated_at` | TEXT | ISO 8601 |

**Índices:** `(date)` UNIQUE

### 4. `journal_entries`

Diário livre e registros de eventos durante o dia.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | TEXT PK | UUID |
| `date` | TEXT | YYYY-MM-DD |
| `period` | TEXT | `morning` \| `afternoon` \| `evening` |
| `body` | TEXT | Texto do diário |
| `entry_type` | TEXT | `free` \| `event` \| `audio_transcript` |
| `created_at` | TEXT | ISO 8601 |
| `updated_at` | TEXT | ISO 8601 |

**Índices:** `(date)`, FTS em `body` (SQLite FTS5)

### 5. `journal_tags`

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | TEXT PK | UUID |
| `entry_id` | TEXT FK | journal_entries.id |
| `tag` | TEXT | Enum de tag |

**Tags válidas:** `work`, `family`, `training`, `study`, `financial`, `relationship`, `health`, `leisure`, `other`

**Índices:** `(entry_id)`, `(tag)`

### 6. `audio_entries` (Fase 3)

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | TEXT PK | UUID |
| `journal_entry_id` | TEXT FK | nullable até transcrição |
| `file_path` | TEXT | Caminho local criptografado |
| `duration_seconds` | INTEGER | Duração |
| `transcript` | TEXT | Texto transcrito |
| `transcription_status` | TEXT | `pending` \| `done` \| `failed` |
| `created_at` | TEXT | ISO 8601 |

### 7. `photo_entries` (futuro)

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | TEXT PK | UUID |
| `journal_entry_id` | TEXT FK | nullable |
| `file_path` | TEXT | Caminho local |
| `caption` | TEXT | Legenda opcional |
| `created_at` | TEXT | ISO 8601 |

### 8. `health_snapshots` (Fase 4)

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | TEXT PK | UUID |
| `date` | TEXT | YYYY-MM-DD |
| `sleep_hours` | REAL | Horas de sono |
| `sleep_start` | TEXT | ISO 8601, nullable |
| `sleep_end` | TEXT | ISO 8601, nullable |
| `steps` | INTEGER | Passos |
| `active_minutes` | INTEGER | Minutos ativos |
| `resting_hr` | INTEGER | FC repouso |
| `avg_hr` | INTEGER | FC média, nullable |
| `workouts` | TEXT (JSON) | Lista de atividades |
| `source` | TEXT | `healthkit` \| `health_connect` \| `manual` |
| `synced_at` | TEXT | ISO 8601 |

**`workouts` exemplo:**
```json
[
  { "type": "running", "durationMinutes": 45, "calories": 380 },
  { "type": "football", "durationMinutes": 90 }
]
```

### 9. `insights` (Fase 2+)

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | TEXT PK | UUID |
| `type` | TEXT | Ver enum abaixo |
| `content` | TEXT | Texto do insight |
| `confidence` | REAL | 0.0–1.0 |
| `evidence` | TEXT (JSON) | IDs e trechos de suporte |
| `entry_ids` | TEXT (JSON) | Array de UUIDs relacionados |
| `date_range_start` | TEXT | nullable |
| `date_range_end` | TEXT | nullable |
| `dismissed` | INTEGER | 0/1 |
| `created_at` | TEXT | ISO 8601 |

**Tipos de insight:** `emotion_pattern`, `cognitive_distortion`, `habit_correlation`, `behavior_pattern`, `weekly_summary`, `suggestion`

### 10. `summaries` (Fase 2+)

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | TEXT PK | UUID |
| `period_type` | TEXT | `daily` \| `weekly` \| `monthly` \| `yearly` |
| `period_start` | TEXT | YYYY-MM-DD |
| `period_end` | TEXT | YYYY-MM-DD |
| `content` | TEXT | Resumo gerado |
| `indices` | TEXT (JSON) | Índices calculados |
| `created_at` | TEXT | ISO 8601 |

**`indices` exemplo:**
```json
{
  "wellbeing": 6.8,
  "anxiety": 4.2,
  "resilience": 7.1,
  "discipline": 5.5,
  "selfConfidence": 6.0,
  "emotionalBalance": 6.3,
  "burnout": 3.8,
  "personalGrowth": 7.0
}
```

### 11. `consolidated_memories` (futuro — Gêmeo Psicológico)

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | TEXT PK | UUID |
| `memory_type` | TEXT | `episodic` \| `semantic` \| `pattern` \| `strategy` |
| `content` | TEXT | Memória consolidada |
| `metadata` | TEXT (JSON) | Tags, datas, emoções associadas |
| `embedding_id` | TEXT FK | Referência ao vetor |
| `consolidated_at` | TEXT | ISO 8601 |
| `valid_until` | TEXT | nullable, para memórias temporárias |

### 12. `entry_embeddings` (Fase 2+)

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | TEXT PK | UUID |
| `source_type` | TEXT | `journal` \| `daily` \| `summary` \| `memory` |
| `source_id` | TEXT | UUID da entidade fonte |
| `embedding` | BLOB | Vetor float32 |
| `model_version` | TEXT | Versão do modelo de embedding |
| `created_at` | TEXT | ISO 8601 |

### 13. `user_settings`

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `key` | TEXT PK | Chave da configuração |
| `value` | TEXT (JSON) | Valor |

**Chaves:**
- `onboarding_completed`
- `morning_reminder_time` — `"08:00"`
- `evening_reminder_time` — `"21:00"`
- `notifications_enabled`
- `biometric_lock`
- `disclaimer_accepted_at`
- `locale_mode` — `"device"` \| `"manual"`
- `locale` — `"pt-BR"` \| `"en"` \| `"es"` (idioma ativo ou escolhido manualmente)
- `llm_model_version`
- `embedding_model_version`

### 14. `notification_log`

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | TEXT PK | UUID |
| `type` | TEXT | `morning` \| `evening` \| `smart` |
| `message` | TEXT | Texto enviado |
| `sent_at` | TEXT | ISO 8601 |
| `opened` | INTEGER | 0/1 |
| `action_taken` | TEXT | nullable — `checkin`, `audio`, `dismissed` |

## Schema SQL

O schema executável está em [`packages/core/src/schema/migrations/001_initial.sql`](../packages/core/src/schema/migrations/001_initial.sql).

## Tipos TypeScript

Definidos em [`packages/core/src/types/`](../packages/core/src/types/).

## Regras de integridade

1. Um `daily_entry` por `(date, period)` — upsert no save
2. Um `daily_goal` por `date`
3. `emotional_metrics` pode existir sem `entry_id` (check-in rápido ou smartwatch)
4. `audio_entries.file_path` nunca exposto fora do sandbox do app
5. `entry_embeddings.embedding` armazenado como BLOB float32 little-endian
6. Delete em cascata: apagar `journal_entry` remove tags e embeddings associados
7. "Apagar tudo" trunca todas as tabelas e reseta `user_settings` exceto `disclaimer_accepted_at`

## Migrações

Estratégia: migrations numeradas em `packages/core/src/schema/migrations/`. Tabela `schema_meta` rastreia versão atual.

```sql
CREATE TABLE IF NOT EXISTS schema_meta (
  version INTEGER NOT NULL,
  applied_at TEXT NOT NULL
);
```

## Queries frequentes

### Dashboard — médias dos últimos N dias
```sql
SELECT date, AVG(mood), AVG(anxiety), AVG(energy), AVG(sleep_quality)
FROM emotional_metrics
WHERE date >= date('now', '-7 days')
GROUP BY date
ORDER BY date;
```

### Streak de dias consecutivos
```sql
-- Calculado em application layer: dias únicos com qualquer registro
SELECT DISTINCT date FROM (
  SELECT date FROM daily_entries
  UNION
  SELECT date FROM journal_entries
  UNION
  SELECT date FROM emotional_metrics
) ORDER BY date DESC;
```

### Busca full-text
```sql
SELECT je.* FROM journal_entries je
JOIN journal_entries_fts fts ON je.id = fts.rowid
WHERE journal_entries_fts MATCH ?;
```

### Correlação sono × ansiedade (Fase 4)
```sql
SELECT
  CASE WHEN hs.sleep_hours < 6 THEN 'low' ELSE 'ok' END AS sleep_bucket,
  AVG(em.anxiety) AS avg_anxiety,
  COUNT(*) AS n
FROM health_snapshots hs
JOIN emotional_metrics em ON hs.date = em.date
GROUP BY sleep_bucket;
```
