# Checklist de Validação — MindMirror MVP

## Comandos

```bash
npm install
npm run build
npm run check
npm run validate
npm run dev
```

## Validação automatizada

Execute `npm run validate` para verificar:

- Estrutura do projeto (migrations, repositórios, IA, segurança, voz)
- `typecheck` em core e mobile
- Testes Vitest (índices, safety, i18n, datas)

**Última execução automatizada:** `npm run validate:beta` passando (typecheck + 16 testes).

Para beta instalável, ver também [BETA-BUILD.md](BETA-BUILD.md) e preencher [DEVICE-VALIDATION-LOG.md](DEVICE-VALIDATION-LOG.md).

## Fluxos obrigatórios (dispositivo/emulador)

- [ ] Onboarding completo (disclaimer, idioma, lembretes, biometria)
- [ ] Idioma automático do aparelho
- [ ] Idioma manual (pt-BR, en, es)
- [ ] Check-in manhã salva e aparece na Home
- [ ] Check-in noite salva métricas no dashboard
- [ ] Check-in rápido de humor
- [ ] Diário livre com tags
- [ ] Diário por voz grava e salva entrada
- [ ] Histórico com busca FTS e filtro
- [ ] Dashboard 7d/30d após 3+ dias
- [ ] Exportação JSON seletiva
- [ ] Apagar todos os dados reinicia onboarding
- [ ] Bloqueio por biometria/PIN
- [ ] Insight reflexivo/LLM após salvar diário
- [ ] Busca semântica no histórico (dev client + modelo embedding)
- [ ] Insight longitudinal no dashboard
- [ ] Detalhe de check-in manhã/noite

## Permissões

- [ ] Notificações: negar não quebra o app
- [ ] Biometria: negar permite fallback PIN
- [ ] Microfone: negar exibe mensagem amigável
- [ ] Export: share sheet abre ou mensagem amigável

## Persistência

- [ ] Dados permanecem após fechar app
- [ ] Streak calcula corretamente
- [ ] Edição no mesmo dia funciona (diário e check-ins)

## Bugs conhecidos / limitações

- Expo Go: IA reflexiva + transcrição simulada (sem `llama.rn` / `whisper.rn`)
- Dev client Android: baixar 3 modelos em Configurações → IA (LLM, embedding, Whisper)
- Health Connect / HealthKit ainda em modo mock
- SQLCipher adiado — ver `docs/SQLCIPHER-DECISION.md`
