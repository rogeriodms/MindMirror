# Log de Validação em Dispositivo — Beta

Registre bugs encontrados durante testes em Android/iOS. Use este template por sessão.

## Sessão

| Campo | Valor |
|-------|-------|
| Data | |
| Dispositivo | |
| OS | |
| Build | Expo Go / Dev Client |
| Locale | |

## Resultados por fluxo

| Fluxo | Status | Notas |
|-------|--------|-------|
| Onboarding | | |
| Idioma automático | | |
| Idioma manual | | |
| Check-in manhã | | |
| Check-in noite | | |
| Check-in rápido | | |
| Diário livre | | |
| Diário por voz + playback | | |
| Histórico FTS + semântico | | |
| Dashboard insights longitudinais | | |
| Download modelos IA (LLM/embed/Whisper) | | dev client |
| Export seletivo | | |
| Apagar dados | | |
| PIN/biometria | | |
| Insight após diário | | |
| Detalhe check-in | | |

## Bugs encontrados

| ID | Severidade | Fluxo | Descrição | Status |
|----|------------|-------|-----------|--------|
| B001 | | | | aberto |

## Correções aplicadas neste ciclo (automáticas/estáticas)

- Script `npm run validate:beta` para checagens de beta
- Histórico dispara busca ao digitar (debounce)
- Tela de voz com playback e regravar
- Recursos de crise por idioma
- Export com opção de redação de conteúdo sensível
- Health correlations no dashboard (quando snapshots existem)
- Model manager unificado (LLM, embedding, Whisper) com download em Configurações
- `llama.rn` + `whisper.rn` integrados (Android dev client)
- Memória semântica (`entry_embeddings`) e insights longitudinais
- Design system (light/dark, AppHeader com voltar, componentes unificados)
- Banners AdMob nas tabs (dev client; ausente no Expo Go)
- Toggle de tema e privacidade de anúncios em Configurações

## Checklist adicional — redesign/monetização

| Fluxo | Status | Notas |
|-------|--------|-------|
| Seta voltar (modais) | | check-in, journal, onboarding |
| Tema claro/escuro | | Settings → Aparência |
| Banner ads (tabs) | | só dev client |
| Sem ads em crisis/check-in | | |

## Comandos

```bash
npm run validate:beta
npm run dev
# Dev client (após eas login):
npm run build:dev:android
```
