# Build Beta — MindMirror

## Pré-requisitos

- Node 20+
- Conta Expo (EAS)
- Android Studio (para emulador ou USB debugging)

## Instalação

```bash
npm install
npm run build
npm run check
npm run validate:beta
```

## Desenvolvimento

```bash
npm run dev
```

Para recursos nativos (`expo-av`, notificações, biometria, futuro Health Connect), use **dev client**:

```bash
npx eas login
npm run build:dev:android
```

Após instalar o APK no dispositivo:

```bash
npm run dev:client
```

### IA local (llama.rn + whisper.rn)

1. Abra **Configurações → IA** e baixe os 3 modelos (LLM, embedding, Whisper).
2. Em builds release, adicione ao `android/app/proguard-rules.pro`:

```proguard
-keep class com.rnwhisper.** { *; }
```

## Perfis EAS

| Perfil | Uso |
|--------|-----|
| `development` | Dev client com debugging |
| `preview` | APK interno para testadores |
| `production` | Release (futuro) |

## Variáveis

Copie `apps/mobile/.env.example` se precisar de overrides locais. Nenhuma chave de API é necessária — o app é 100% local.

## Health Connect (Android)

O adapter `HealthConnectBridge` tenta usar dados reais no Android quando o módulo nativo estiver disponível no dev client. Sem dev client, cai em `MockHealthBridge`.

## Auditoria de dependências

```bash
npm audit
```

Classifique: runtime crítico vs dev-only vs transitivo Expo. Corrija apenas o que não quebrar o SDK 52.
