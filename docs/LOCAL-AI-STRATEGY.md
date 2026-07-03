# Estratégia de IA local — MindMirror

Toda inferência roda no dispositivo. Nenhum texto do diário, áudio ou embedding sai do aparelho sem consentimento explícito do usuário.

## Estado da implementação (Android dev client)

| Componente | Runtime | Código |
|------------|---------|--------|
| LLM análise | `llama.rn` | `apps/mobile/src/ai/llama-service.ts`, `on-device-provider.ts` |
| Embeddings | `llama.rn` (`context.embedding`) | `embedding-queue.ts`, `entry_embeddings` (migration v5) |
| Transcrição | `whisper.rn` | `whisper-transcriber.ts` |
| Motor psicológico | Core + LLM | `packages/core/src/ai/psychological-engine.ts` |
| Insights longitudinais | Fila assíncrona | `longitudinal-queue.ts`, `consolidated_memories` |
| Fallback Expo Go | Heurístico | `reflective-analyzer.ts`, `MockTranscriber` |

Modelos são baixados em **Configurações → IA** (Wi-Fi recomendado). Expo Go continua com análise reflexiva sem modelos nativos.

## Visão geral

```mermaid
flowchart LR
    input[TextoOuTranscricao] --> preprocess[Preprocessamento]
    preprocess --> llm[LLMLocal]
    preprocess --> embed[EmbeddingsLocais]
    llm --> motor[MotorPsicologico]
    embed --> vector[IndiceVetorialLocal]
    motor --> insights[InsightsEResumos]
    vector --> search[BuscaSemantica]
    search --> chat[ChatComHistorico]
    motor --> chat
```

## Modelos recomendados

### LLM principal (análise + conversa)

| Modelo | Tamanho | Uso | Dispositivo mínimo |
|--------|---------|-----|-------------------|
| **Qwen3-1.7B** (Q4_K_M) | ~1.2 GB | Análise, resumos, chat leve | 6 GB RAM |
| **Gemma-2-2B** (Q4) | ~1.5 GB | Alternativa equilibrada | 6 GB RAM |
| **Llama-3.2-1B** (Q4) | ~0.8 GB | Dispositivos modestos | 4 GB RAM |

**Recomendação MVP:** Qwen3-1.7B quantizado — bom equilíbrio qualidade/velocidade em português, inglês e espanhol.

**Runtime:** llama.cpp via módulo nativo (padrão similar ao `expo-llama-native` do CogniLearn-OS).

### Embeddings (busca semântica)

| Modelo | Dimensões | Tamanho |
|--------|-----------|---------|
| **multilingual-e5-small** | 384 | ~120 MB |
| **bge-small-en-v1.5** | 384 | ~130 MB |

**Recomendação:** multilingual-e5-small — suporta pt/en/es para memória longitudinal multilíngue.

### Transcrição (Fase 3)

| Modelo | Tamanho | Idiomas |
|--------|---------|---------|
| **Whisper small** (quantizado) | ~250 MB | pt, en, es |
| **Whisper base** | ~150 MB | Fallback para dispositivos fracos |

**Runtime:** whisper.cpp integrado nativamente; idioma hint do locale ativo do usuário.

## Motor psicológico

Pipeline em 4 etapas, executado após cada registro significativo (diário livre, check-in noite) ou sob demanda:

### Etapa 1 — Extração estruturada (LLM)

Prompt com saída JSON:

```json
{
  "emotions": [
    { "name": "anxiety", "intensity": 0.7, "evidence": "trecho do texto" }
  ],
  "cognitiveDistortions": [
    { "type": "catastrophizing", "phrase": "vou perder tudo", "evidence": "..." }
  ],
  "topics": ["work", "sleep"],
  "sentiment": 0.35
}
```

**Emoções detectáveis:** happiness, sadness, fear, anxiety, anger, guilt, shame, hope.

**Distorções:** catastrophizing, overgeneralization, all_or_nothing, mind_reading, personalization, negative_filter.

### Etapa 2 — Correlação com histórico (SQL + embeddings)

- Busca entradas similares nos últimos 30/90 dias via cosine similarity
- Queries agregadas: médias de métricas por tag, dia da semana, contexto
- Cruza com `health_snapshots` quando disponível (Fase 4)

### Etapa 3 — Geração de insight (LLM)

Input: extração atual + top-5 entradas relacionadas + métricas recentes + **locale do usuário**.

Output: insight em linguagem reflexiva, nunca diagnóstica. Ver [SAFETY-PRIVACY.md](SAFETY-PRIVACY.md).

### Etapa 4 — Persistência

- Salva em `insights` com `evidence` (IDs e trechos)
- Atualiza `entry_embeddings` para a entrada atual
- Agenda consolidação semanal em background

## Prompts por idioma

Prompts do sistema ficam em `packages/core/src/ai/prompts/{locale}/`:

```
prompts/
├── pt-BR/
│   ├── analyze-entry.txt
│   ├── weekly-summary.txt
│   ├── reflection.txt
│   └── chat-system.txt
├── en/
└── es/
```

Regra: **sempre injetar `{{locale}}` e instruir "responda exclusivamente em {idioma}"**.

## Índices compostos

Calculados sem LLM (determinísticos) a partir de `emotional_metrics` e frequência de registros:

| Índice | Fórmula simplificada |
|--------|---------------------|
| Bem-estar | média(mood, energy, 10-anxiety) / 3 |
| Ansiedade | média(anxiety, stress) |
| Disciplina | % dias com check-in manhã + objetivo cumprido |
| Energia | média(energy) |
| Equilíbrio emocional | 1 - stddev(mood, anxiety, stress) normalizado |
| Resiliência | recuperação de humor após dias ruins (heurística) |
| Burnout | combinação sono baixo + stress alto + energia baixa |
| Evolução pessoal | tendência de bem-estar em 30 dias (regressão simples) |

## Busca semântica e memória

### Curto prazo (Fase 2)
- Embedding de cada `journal_entry` e `daily_entry`
- Busca por similaridade para chat: "Por que estou desmotivado?"

### Médio prazo (Fase 2+)
- Resumos semanais consolidados como novos documentos embeddados

### Longo prazo (Gêmeo Psicológico)
- `consolidated_memories` geradas mensalmente:
  - Padrões emocionais recorrentes
  - Gatilhos identificados
  - Estratégias que funcionaram
  - Temas persistentes (ex.: medo de mudar emprego desde fevereiro)

## Modos de execução

| Modo | Quando | Comportamento |
|------|--------|---------------|
| `mock` | Dev/testes | Respostas fixas, sem modelo |
| `on_device` | Produção | LLM local real |
| `deferred` | Bateria baixa | Enfileira análise para quando carregar |

## Performance e UX

1. **Análise em background** — não bloquear UI após salvar diário
2. **Streaming** — chat com tokens progressivos
3. **Cache de prompt** — system prompt carregado uma vez
4. **Limite de contexto** — últimos 4K tokens + top-5 memórias relevantes
5. **Indicador visual** — "Analisando seus registros..." com progresso
6. **Cancelamento** — usuário pode cancelar análise longa

## Download e gestão de modelos

- Modelos **não** bundled no APK inicial (tamanho)
- Download na primeira ativação da IA (Wi-Fi recomendado)
- Armazenamento em sandbox criptografado do app
- Configurações: ver versão do modelo, espaço usado, re-download

## Integração com código

| Módulo | Caminho |
|--------|---------|
| Tipos de análise | `packages/core/src/ai/types.ts` |
| Prompts | `packages/core/src/ai/prompts/` |
| Motor | `packages/core/src/ai/psychological-engine.ts` |
| Safety filter | `packages/core/src/safety/` |
| Provider LLM | `apps/mobile/src/ai/llm-provider.ts` |

## Critérios de sucesso (Fase 2)

- [ ] Análise de entrada em < 15s em dispositivo médio (6 GB RAM)
- [ ] Insights citam evidências reais (IDs de entradas)
- [ ] Respostas no idioma ativo do usuário
- [ ] Nenhuma chamada de rede durante inferência
- [ ] Modo mock funcional para desenvolvimento sem GPU

## Riscos

| Risco | Mitigação |
|-------|-----------|
| Modelo pequeno alucina padrões | Exigir `evidence` com trechos literais; confidence score |
| Lentidão em Android antigo | Modelo 1B + processamento noturno |
| Falsos positivos em distorções | Apresentar como "possível", nunca afirmar |
| Uso excessivo de bateria | Modo deferred + análise sob demanda |
