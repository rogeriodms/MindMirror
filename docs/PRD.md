# PRD — MindMirror

## 1. Resumo executivo

O **MindMirror** é um aplicativo de diário psicológico com IA local que ajuda o usuário a desenvolver autoconhecimento através de registros estruturados, análise de padrões emocionais e correlações com hábitos e dados de saúde. Todos os dados permanecem no dispositivo.

**Proposta de valor:** transformar registros diários dispersos em insights acionáveis ao longo do tempo, funcionando como um coach de autoconsciência — não como substituto de terapia.

## 2. Problema

Diários tradicionais exigem disciplina, não conectam informações entre dias e raramente revelam padrões invisíveis (ex.: irritação após reuniões conflituosas + sono ruim + queda de produtividade). Chatbots genéricos respondem apenas ao texto atual, sem memória longitudinal.

## 3. Solução

Um app mobile que combina:

- Registro estruturado (texto, voz, foto, check-in rápido)
- Dados de smartwatch (sono, exercício, frequência cardíaca)
- IA local para análise, reflexão e busca semântica
- Dashboard de evolução com índices e correlações
- Notificações inteligentes que incentivam o hábito

## 4. Público-alvo

**Primário:** adultos 25–45 anos interessados em autoconhecimento, performance (carreira + esporte) e privacidade de dados sensíveis.

**Secundário:** pessoas em acompanhamento terapêutico que desejam organizar reflexões entre sessões (com exportação para compartilhar com profissional, se desejado).

## 5. Posicionamento

| Atributo | MindMirror |
|----------|------------|
| Tagline | Entenda seus padrões. Cuide da sua mente. Evolua todos os dias. |
| Diferencial | Análise longitudinal 100% local, multilíngue (pt-BR, en, es) |
| Tom | Acolhedor, reflexivo, nunca diagnóstico |
| Concorrentes | Day One, Reflectly, Rosebud — mas com IA local e memória profunda |

## 6. Princípios de produto

1. **Privacidade primeiro** — dados nunca saem do dispositivo sem consentimento explícito
2. **Não diagnosticar** — linguagem de padrões e reflexão, nunca rótulos clínicos
3. **Hábito > features** — registrar em < 3 minutos é mais importante que análise complexa
4. **Memória longitudinal** — o valor está em conectar informações ao longo de meses
5. **Transparência** — a IA explica de onde tirou cada insight

## 7. Funcionalidades por fase

### Fase 1 — Diário e registro emocional (MVP 30 dias)

- Diário em texto com perguntas guiadas (manhã/noite)
- Check-in rápido: humor, ansiedade, estresse, energia, sono
- Objetivos diários
- Tags de contexto (trabalho, família, treino, etc.)
- Histórico pesquisável
- Dashboard básico (gráficos de 7/30 dias)
- Notificações fixas configuráveis
- Idioma automático (aparelho) ou escolha manual (pt-BR, en, es)

### Fase 2 — IA local para reflexão

- Análise de emoções no texto
- Detecção de distorções cognitivas
- Reflexões guiadas por perguntas
- Resumo diário e semanal automático
- Índices: bem-estar, ansiedade, disciplina, energia, equilíbrio emocional
- Busca semântica no histórico

### Fase 3 — Voz e análise verbal

- Gravação de áudio (1–3 min)
- Transcrição local (Whisper.cpp)
- Análise do conteúdo transcrito
- Comparação texto vs. voz

### Fase 4 — Smartwatch e saúde

- Sono automático (HealthKit / Health Connect)
- Exercícios e atividades
- Frequência cardíaca e passos
- Correlações sono/treino × humor/ansiedade

### Fase 5 — Notificações inteligentes

- Lembretes adaptativos baseados em comportamento
- Sugestão de formato (texto, áudio, check-in rápido)
- Follow-up em preocupações mencionadas dias atrás

### Futuro — Gêmeo psicológico digital

- Modelo evolutivo de padrões pessoais
- Respostas a: "Estou repetindo um padrão?", "O que costuma funcionar?"
- Memórias consolidadas mensais/anuais

## 8. Motor psicológico (visão)

A IA analisa quatro dimensões:

| Dimensão | O que detecta |
|----------|---------------|
| **Emoções** | Felicidade, tristeza, medo, ansiedade, raiva, culpa, vergonha, esperança |
| **Distorções cognitivas** | Catastrofização, generalização, tudo-ou-nada, leitura mental, personalização, filtro negativo |
| **Padrões comportamentais** | Procrastinação, motivação, cansaço, rendimento, desistência, gatilhos sociais |
| **Correlações de hábitos** | Sono, exercício, alimentação, trabalho, lazer × humor, ansiedade, produtividade |

## 9. Dashboard (visão)

### Gráficos de evolução
Humor, ansiedade, sono, produtividade, motivação, energia, autoconfiança, estresse.

### Gráficos de impacto
- Eventos que pioram o humor (trabalho, pouco sono, financeiro, relacionamentos)
- Eventos que melhoram o humor (treino, futebol, família, aprendizado)

### Índices compostos
Bem-estar, ansiedade, resiliência, disciplina, autoconfiança, equilíbrio emocional, burnout, evolução pessoal.

## 10. Métricas de sucesso

| Métrica | Meta (30 dias) |
|---------|----------------|
| Retenção D7 | ≥ 40% |
| Registros/semana | ≥ 5 |
| Tempo médio de registro | ≤ 3 min |
| Insights considerados úteis | ≥ 60% (feedback in-app) |
| Crash-free sessions | ≥ 99% |

## 11. Fora de escopo (MVP)

- Diagnóstico ou prescrição de tratamento
- Compartilhamento social
- Sincronização em nuvem
- Terapia por chat em tempo real
- Análise de tom de voz (fase posterior)
- Registro por foto com análise visual (fase posterior)

## 12. Riscos e mitigações

| Risco | Mitigação |
|-------|-----------|
| IA local lenta em dispositivos antigos | Modelo quantizado pequeno + processamento em background |
| Usuário interpreta insight como diagnóstico | Regras de linguagem + disclaimers persistentes |
| Crise emocional grave | Detecção de palavras-chave + orientação para CVV (188) e profissional |
| Abandono por complexidade | MVP minimalista, registro em 3 minutos |
| Dados sensíveis comprometidos | SQLite criptografado + biometria |

## 13. Referências

- [MVP 30 dias](MVP-30-DAYS.md)
- [Modelo de dados](DATA-MODEL.md)
- [Estratégia de IA local](LOCAL-AI-STRATEGY.md)
- [Integração com saúde](HEALTH-INTEGRATION.md)
- [Segurança e privacidade](SAFETY-PRIVACY.md)
