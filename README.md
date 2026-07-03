# MindMirror

**Entenda seus padrões. Cuide da sua mente. Evolua todos os dias.**

Diário inteligente de autoconhecimento com IA local, foco em privacidade e análise longitudinal de emoções, hábitos e comportamentos.

> Este app oferece apoio, organização e reflexão. **Não substitui** psicólogo, psiquiatra ou atendimento médico.

## Visão

O MindMirror ajuda o usuário a registrar pensamentos, emoções, sono, energia, ansiedade, estresse, atividades e eventos importantes. A IA atua como **analista comportamental pessoal**, identificando padrões ao longo do tempo — sem enviar dados sensíveis para a nuvem.

## Documentação

| Documento | Descrição |
|-----------|-----------|
| [PRD](docs/PRD.md) | Visão de produto, fases e roadmap |
| [MVP 30 dias](docs/MVP-30-DAYS.md) | Escopo, telas, fluxos e critérios de aceite |
| [Modelo de dados](docs/DATA-MODEL.md) | Entidades, schema SQLite e tipos |
| [IA local](docs/LOCAL-AI-STRATEGY.md) | LLM, embeddings, transcrição e motor psicológico |
| [Integração saúde](docs/HEALTH-INTEGRATION.md) | HealthKit, Health Connect e smartwatch |
| [Segurança e ética](docs/SAFETY-PRIVACY.md) | Regras de linguagem, privacidade e crise |
| [Internacionalização](docs/I18N.md) | Idiomas, detecção do aparelho e escolha manual |

## Estrutura do repositório

```
MindMirror/
├── apps/mobile/          # App Expo (React Native)
├── packages/core/        # Tipos, schema, prompts e regras de segurança
└── docs/                 # PRD e especificações
```

## Stack planejada

- **Mobile:** Expo (React Native) com expo-router
- **Banco local:** SQLite criptografado (expo-sqlite + SQLCipher)
- **IA local:** modelo quantizado (Qwen3/Gemma/Llama via llama.cpp)
- **Transcrição:** Whisper.cpp (fase 3)
- **Embeddings:** modelo local para busca semântica no histórico
- **Saúde:** HealthKit (iOS) e Health Connect (Android)

## Roadmap resumido

1. **Fase 1** — Diário em texto, check-in emocional, dashboard básico
2. **Fase 2** — IA local para reflexão, resumos e índices
3. **Fase 3** — Diário por voz com transcrição local
4. **Fase 4** — Smartwatch e correlações saúde × mente
5. **Fase 5** — Notificações inteligentes
6. **Futuro** — Gêmeo psicológico digital

## Desenvolvimento

```bash
# Instalar dependências
npm install

# Build do core + typecheck completo
npm run typecheck

# Iniciar app mobile
npm run dev
```

### Estrutura do app mobile

- `app/onboarding/` — fluxo inicial multilíngue
- `app/(tabs)/` — Home, Histórico, Dashboard, Configurações
- `app/checkin/` — manhã, noite, check-in rápido
- `app/journal/` — diário livre e detalhe
- `src/db/` — SQLite local e migrations
- `src/repositories/` — camada de dados
- `src/ai/` — IA local mock + fila de análise
- `src/security/` — biometria e detecção de crise

## Licença

Projeto privado — uso pessoal.
