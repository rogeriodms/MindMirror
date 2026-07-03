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
| Histórico FTS | | |
| Dashboard 7d/30d | | |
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
- Model manager para IA experimental

## Comandos

```bash
npm run validate:beta
npm run dev
# Dev client (após eas login):
npm run build:dev:android
```
