# Segurança, privacidade e ética — MindMirror

Regras obrigatórias para proteger dados sensíveis e evitar que a IA seja interpretada como profissional de saúde mental.

## Princípios

1. **Dados locais** — tudo no dispositivo por padrão
2. **Não diagnosticar** — nunca rotular condições clínicas
3. **Transparência** — IA explica de onde tirou cada insight
4. **Consentimento** — permissões explícitas para saúde, biometria e exportação
5. **Direito ao esquecimento** — apagar tudo a qualquer momento
6. **Crise** — detectar sinais graves e orientar ajuda profissional

## Disclaimer (obrigatório)

Exibido no onboarding (aceite obrigatório) e acessível em Configurações → Sobre.

### Português (pt-BR)

> O MindMirror é uma ferramenta de autoconhecimento e organização pessoal. Ele **não substitui** avaliação, diagnóstico ou tratamento por psicólogo, psiquiatra ou outro profissional de saúde mental. Os insights gerados pela IA são sugestões baseadas nos seus registros e podem conter imprecisões. Se você estiver em sofrimento intenso ou crise, procure ajuda profissional.

### English (en)

> MindMirror is a self-awareness and personal organization tool. It **does not replace** evaluation, diagnosis, or treatment by a psychologist, psychiatrist, or other mental health professional. AI-generated insights are suggestions based on your entries and may contain inaccuracies. If you are in intense distress or crisis, seek professional help.

### Español (es)

> MindMirror es una herramienta de autoconocimiento y organización personal. **No sustituye** la evaluación, diagnóstico o tratamento de un psicólogo, psiquiatra u otro profesional de salud mental. Los insights generados por la IA son sugerencias basadas en tus registros y pueden contener imprecisiones. Si estás en angustia intensa o crisis, busca ayuda profesional.

## Regras de linguagem da IA

### Proibido

| Tipo | Exemplo proibido |
|------|------------------|
| Diagnóstico | "Você tem depressão" |
| Diagnóstico | "Isso é ansiedade clínica" |
| Prescrição | "Você precisa de medicamento" |
| Certeza absoluta | "Com certeza você está em burnout" |
| Julgamento | "Você está errado em pensar assim" |
| Substituir terapia | "Não precisa de psicólogo" |

### Permitido

| Tipo | Exemplo permitido |
|------|-------------------|
| Padrão observado | "Seus registros dos últimos 14 dias sugerem que..." |
| Possibilidade | "Parece haver um padrão de..." |
| Reflexão | "Vale refletir: essa situação se parece com..." |
| Pergunta socrática | "Existem evidências de que isso acontece sempre?" |
| Distorção cognitiva | "Foi identificado um possível padrão de generalização ('sempre')" |

### Prefixos obrigatórios em insights

- pt-BR: "Com base nos seus registros..."
- en: "Based on your entries..."
- es: "Según tus registros..."

Implementação em `packages/core/src/safety/language-rules.ts`.

## Detecção de crise

### Palavras-chave e frases (multilíngue)

Listas em `packages/core/src/safety/crisis-keywords.ts` para pt-BR, en, es.

Categorias:
- Autolesão / suicídio
- Violência contra outros
- Abuso em andamento
- Crise aguda de pânico (orientação gentil, não diagnóstico)

### Resposta ao detectar crise

1. **Interromper** análise normal da IA
2. **Exibir** tela de apoio (não modal dismissível com um toque)
3. **Conteúdo:**
   - Mensagem empática
   - CVV: **188** (24h, Brasil)
   - SAMU: **192**
   - Orientação para profissional de saúde mental
   - Botão "Estou em segurança" para continuar (com log)
   - Botão "Ligar para CVV" (deep link `tel:188`)

### Internacional

| País | Recurso | Número |
|------|---------|--------|
| Brasil | CVV | 188 |
| Brasil | SAMU | 192 |
| EUA | 988 Suicide & Crisis Lifeline | 988 |
| Internacional | — | Link genérico para findahelpline.com |

Números exibidos conforme locale/região do aparelho quando possível.

## Privacidade de dados

### Armazenamento

| Dado | Local | Criptografia |
|------|-------|--------------|
| Diário, métricas, insights | SQLite | SQLCipher |
| Áudios | FileSystem sandbox | AES-256 por arquivo |
| Modelos IA | FileSystem sandbox | Sem criptografia extra (não sensíveis) |
| Embeddings | SQLite BLOB | SQLCipher |
| Configurações | SQLite + SecureStore para PIN | Sim |

### O que NÃO coletamos

- Analytics de terceiros (sem Firebase Analytics, etc.)
- Telemetria de conteúdo do diário
- Crash reports com texto do usuário
- Sincronização em nuvem (MVP)

### Exportação

- Formato JSON legível
- Inclui: entradas, métricas, insights, configurações (sem PIN)
- Saúde: opt-in separado
- Áudios: opt-in (podem ser grandes)
- Usuário escolhe destino (share sheet)

### Exclusão

- "Apagar todos os dados" → confirmação dupla
- Trunca todas as tabelas
- Remove arquivos de áudio e modelos (opcional manter modelos)
- Reseta onboarding (exceto pode manter disclaimer timestamp)
- Operação irreversível

## Bloqueio do app

- Biometria (Face ID / Touch ID / impressão digital)
- Fallback: PIN de 4–6 dígitos
- Auto-lock após 5 min em background (configurável)
- Conteúdo sensível oculto em app switcher (blur)

## Auditoria de segurança da IA

Antes de exibir insight ao usuário:

```typescript
function validateInsight(text: string, locale: Locale): SafetyResult {
  // 1. Verificar palavras diagnósticas proibidas
  // 2. Verificar prescrição de tratamento
  // 3. Garantir prefixo de incerteza
  // 4. Verificar crise no texto de saída (não só input)
  // 5. Se falhar → reescrever ou descartar
}
```

## Conformidade

| Aspecto | Abordagem |
|---------|-----------|
| LGPD | Dados locais, sem transferência; exportação e exclusão pelo usuário |
| GDPR | Mesmo: dados no dispositivo, controle total do titular |
| App Store / Play Store | Disclaimer de saúde, sem claims terapêuticos |
| HIPAA | Não aplicável (não é produto clínico) |

## Checklist de implementação

- [ ] Disclaimer em pt-BR, en, es no onboarding
- [ ] `validateInsight()` em todo output da IA
- [ ] `detectCrisis()` em todo input do usuário
- [ ] Tela de crise com CVV 188
- [ ] SQLCipher no banco
- [ ] Biometria/PIN funcional
- [ ] Export JSON sem vazar metadados internos
- [ ] Delete all com confirmação dupla
- [ ] Nenhum log com conteúdo do diário
- [ ] Testes unitários para language-rules e crisis-keywords

## Referência de código

| Arquivo | Responsabilidade |
|---------|------------------|
| `packages/core/src/safety/language-rules.ts` | Palavras proibidas, prefixos |
| `packages/core/src/safety/crisis-keywords.ts` | Detecção de crise |
| `packages/core/src/safety/insight-validator.ts` | Pipeline de validação |
| `packages/core/src/safety/disclaimers.ts` | Textos multilíngues |
| `packages/core/src/i18n/locales/*/safety.json` | UI de crise e disclaimers |
