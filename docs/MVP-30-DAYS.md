# MVP 30 dias — MindMirror

Escopo fechado para validar o hábito diário de registro e a base de dados pessoal antes de adicionar IA, voz e smartwatch.

## Objetivo

Em 30 dias de uso, o usuário deve conseguir:

1. Registrar manhã e noite em menos de 3 minutos
2. Ver tendências de humor, ansiedade, energia e sono após 7 dias
3. Ter todos os dados salvos localmente com proteção por biometria
4. Receber lembretes configuráveis sem sentir invasão

## Escopo incluído

| Feature | Detalhe |
|---------|---------|
| Onboarding | Boas-vindas, disclaimer ético, idioma, configuração de horários de lembrete |
| Check-in manhã | Humor, energia, gratidão (3 itens), objetivo do dia, obstáculo previsto |
| Check-in noite | Humor, ansiedade, estresse, energia, vitória, erro, aprendizado |
| Diário livre | Texto com tags de contexto |
| Objetivo diário | 1 objetivo principal com status (feito/parcial/não feito) |
| Histórico | Lista cronológica com busca por texto e filtro por tag |
| Dashboard | Gráficos de linha (7 e 30 dias) para humor, ansiedade, energia, sono |
| Notificações | 2 lembretes fixos (manhã e noite), horário configurável |
| Segurança | Bloqueio por biometria/PIN na abertura |
| Configurações | Horários, idioma, exportar dados (JSON), apagar tudo |

## Escopo excluído (fases posteriores)

- IA local e insights automáticos
- Diário por voz e transcrição
- Integração com smartwatch
- Notificações inteligentes contextuais
- Resumos semanais/mensais automáticos
- Chat com IA
- Gêmeo psicológico digital
- Registro por foto

## Mapa de telas

```mermaid
flowchart TD
    splash[Splash] --> lock[BiometriaOuPIN]
    lock --> home[HomeHoje]
    home --> morning[CheckInManha]
    home --> evening[CheckInNoite]
    home --> journal[DiarioLivre]
    home --> history[Historico]
    home --> dashboard[Dashboard]
    home --> settings[Configuracoes]
    onboarding[Onboarding] --> home
    splash --> onboarding
```

### 1. Splash + Onboarding (primeira execução)

**Telas:**
1. Boas-vindas — "MindMirror: seu espelho mental"
2. Disclaimer — "Não substitui profissional de saúde mental"
3. Privacidade — "Seus dados ficam apenas neste dispositivo"
4. Idioma — "Usar idioma do aparelho" ou escolha manual (pt-BR, en, es)
5. Horários — escolher hora do lembrete manhã e noite
6. Biometria — ativar bloqueio (opcional, recomendado)

**Critérios de aceite:**
- [ ] Usuário só avança após aceitar disclaimer
- [ ] Horários padrão: 08:00 (manhã) e 21:00 (noite)
- [ ] Onboarding não reaparece após conclusão

### 2. Home — Hoje

**Elementos:**
- Saudação com data
- Card de check-in manhã (pendente/concluído)
- Card de check-in noite (pendente/concluído)
- Botão rápido: "Como estou agora?" (humor 0–10)
- Atalho para diário livre
- Objetivo do dia (se definido na manhã)
- Streak de dias consecutivos

**Critérios de aceite:**
- [ ] Status dos check-ins atualiza em tempo real
- [ ] Streak conta dias com pelo menos 1 registro
- [ ] Check-in rápido salva em < 2 toques

### 3. Check-in manhã

**Campos:**

| Campo | Tipo | Obrigatório |
|-------|------|-------------|
| Como estou ao acordar? | Escala 0–10 | Sim |
| Como dormi? | Escala 0–10 | Sim |
| Pelo que sou grato? | Lista (3 itens) | Não |
| Objetivo principal hoje | Texto curto | Sim |
| O que pode atrapalhar? | Texto curto | Não |
| Como vou reagir se acontecer? | Texto curto | Não |

**Critérios de aceite:**
- [ ] Salva como `DailyEntry` com `period: morning`
- [ ] Tempo médio de preenchimento ≤ 2 min
- [ ] Pode ser editado no mesmo dia

### 4. Check-in noite

**Campos:**

| Campo | Tipo | Obrigatório |
|-------|------|-------------|
| Como foi meu dia? | Escala 0–10 | Sim |
| Humor | Escala 0–10 | Sim |
| Ansiedade | Escala 0–10 | Sim |
| Estresse | Escala 0–10 | Sim |
| Energia | Escala 0–10 | Sim |
| Maior vitória | Texto | Não |
| Maior erro | Texto | Não |
| O que aprendi? | Texto | Não |
| Objetivo cumprido? | feito/parcial/não | Sim (se objetivo definido) |
| O que melhorar amanhã? | Texto | Não |

**Critérios de aceite:**
- [ ] Salva como `DailyEntry` com `period: evening`
- [ ] Métricas emocionais vão para `EmotionalMetrics`
- [ ] Status do objetivo atualiza `DailyGoal`

### 5. Diário livre

**Campos:**
- Texto (multilinha, sem limite rígido no MVP)
- Tags: trabalho, família, treino, estudo, financeiro, relacionamento, saúde, lazer, outro
- Momento: manhã, tarde, noite (auto-detectado por hora)

**Critérios de aceite:**
- [ ] Salva como `JournalEntry`
- [ ] Tags são selecionáveis (múltipla escolha)
- [ ] Aparece no histórico imediatamente

### 6. Histórico

**Elementos:**
- Lista cronológica (mais recente primeiro)
- Cada item mostra: data, tipo (manhã/noite/livre), preview do texto, tags
- Busca por texto
- Filtro por tag e por tipo
- Toque abre detalhe (somente leitura no MVP; edição no mesmo dia)

**Critérios de aceite:**
- [ ] Busca retorna resultados em < 500ms (local)
- [ ] Filtros combinam (tag + tipo)

### 7. Dashboard

**Gráficos (período 7 e 30 dias):**
- Humor (linha)
- Ansiedade (linha)
- Energia (linha)
- Sono (linha, da métrica manhã "como dormi" + noite se houver)

**Cards resumo:**
- Média de humor (7 dias)
- Dias registrados / total
- Streak atual
- Tag mais frequente

**Critérios de aceite:**
- [ ] Gráficos aparecem após ≥ 3 dias de dados
- [ ] Mensagem amigável quando dados insuficientes
- [ ] Alternância 7d / 30d

### 8. Configurações

**Opções:**
- Idioma — automático (aparelho) ou manual (pt-BR, en, es)
- Horários de notificação (manhã/noite)
- Ativar/desativar notificações
- Biometria/PIN
- Exportar dados (JSON)
- Apagar todos os dados (com confirmação dupla)
- Sobre / Disclaimer / Versão

**Critérios de aceite:**
- [ ] Export gera arquivo JSON legível
- [ ] Apagar remove tudo do SQLite e reinicia onboarding
- [ ] Alterar horário reprograma notificações

## Fluxo do usuário — dia típico

```mermaid
sequenceDiagram
    participant U as Usuario
    participant N as Notificacao
    participant A as App
    participant DB as SQLiteLocal

    N->>U: Lembrete manha 08:00
    U->>A: Abre check-in manha
    A->>DB: Salva DailyEntry morning
    Note over U,A: Durante o dia
    U->>A: Diario livre apos reuniao
    A->>DB: Salva JournalEntry
    N->>U: Lembrete noite 21:00
    U->>A: Abre check-in noite
    A->>DB: Salva DailyEntry evening + EmotionalMetrics
    U->>A: Abre dashboard
    A->>DB: Le ultimos 7 dias
    A->>U: Mostra graficos
```

## Perguntas guiadas — referência completa

### Manhã
1. Como estou me sentindo ao acordar? (0–10)
2. Como dormi? (0–10)
3. Qual é meu objetivo principal hoje?
4. Pelo que sou grato hoje? (3 coisas)
5. O que pode me atrapalhar hoje?
6. Como vou reagir se isso acontecer?

### Durante o dia (diário livre / evento)
1. O que aconteceu?
2. O que eu pensei naquele momento?
3. O que senti?
4. Como reagi?
5. Minha reação ajudou ou piorou?
6. Como eu poderia reagir melhor?

*No MVP, o diário livre é texto aberto. As perguntas guiadas completas entram na Fase 2 com IA.*

### Noite
1. Como foi meu dia? (0–10)
2. Humor, ansiedade, estresse, energia (0–10)
3. Maior vitória / maior erro / o que aprendi
4. Objetivo cumprido?
5. O que melhorar amanhã?

### Revisão semanal (Fase 2)
Reservada para resumo automático por IA.

## Definição de pronto (DoD)

- [ ] Todas as telas implementadas e navegáveis
- [ ] Dados persistem após fechar o app
- [ ] Notificações disparam nos horários configurados
- [ ] Dashboard funciona com ≥ 3 dias de dados
- [ ] Export e delete funcionam
- [ ] Disclaimer visível no onboarding e em Configurações
- [ ] Testes manuais em Android e iOS
- [ ] Nenhum dado enviado para rede

## Estimativa de implementação

| Bloco | Esforço |
|-------|---------|
| Setup Expo + SQLite + navegação | 2–3 dias |
| Telas de registro (manhã/noite/livre) | 3–4 dias |
| Histórico + busca | 1–2 dias |
| Dashboard com gráficos | 2–3 dias |
| Notificações + biometria | 1–2 dias |
| Onboarding + settings + export | 1–2 dias |
| Testes e polish | 2–3 dias |
| **Total** | **~12–19 dias** |

## Próximo passo após MVP 30 dias

Integrar motor de IA local (Fase 2) para gerar primeiro resumo diário e detectar emoções no texto do diário livre.
