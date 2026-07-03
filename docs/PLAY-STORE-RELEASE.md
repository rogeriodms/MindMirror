# Publicação na Google Play — MindMirror

Guia passo a passo para publicar na faixa de **teste interno** com EAS Build.

**Suas escolhas:**
- Build: **EAS (nuvem)**
- AdMob: **criar agora** (IDs reais antes do teste interno)
- Privacidade: rascunho em [`PRIVACY-POLICY.md`](./PRIVACY-POLICY.md)
- Faixa inicial: **teste interno**
- Modelos IA: **HuggingFace** (por enquanto)

---

## Visão geral (ordem recomendada)

| # | Etapa | Tempo estimado |
|---|--------|----------------|
| 1 | Conta Google Play Developer ($25 única) | 30 min |
| 2 | Conta AdMob + IDs reais | 20 min |
| 3 | Hospedar política de privacidade (URL pública) | 15 min |
| 4 | Configurar EAS + secrets | 15 min |
| 5 | Build AAB (`internal`) na nuvem | 20–40 min |
| 6 | Play Console: app, Data Safety, classificação | 45 min |
| 7 | Upload AAB + testadores internos | 15 min |

---

## 1. Google Play Developer

1. Acesse https://play.google.com/console/signup
2. Pague a taxa única de **US$ 25**
3. Complete verificação de identidade (pode levar alguns dias)

---

## 2. AdMob — criar IDs reais

> **Importante:** não publique com os IDs de teste (`ca-app-pub-3940256099942544/...`). Eles estão no código só para desenvolvimento.

### 2.1 Criar conta e app

1. https://admob.google.com/ → criar conta
2. **Apps** → **Adicionar app**
3. Escolha **Android**
4. Nome: `MindMirror`
5. **O app já está publicado?** → **Não** (ainda)
6. Pacote: `com.maggiotech.mindmirror`

Anote o **App ID** (formato `ca-app-pub-XXXXXXXX~YYYYYYYY`).

### 2.2 Criar unidade de anúncio

1. No app MindMirror → **Unidades de anúncio** → **Adicionar**
2. Formato: **Banner**
3. Nome: `Banner Principal`
4. Anote o **ID da unidade** (formato `ca-app-pub-XXXXXXXX/ZZZZZZZZ`)

### 2.3 Apps de saúde mental

Revise: https://support.google.com/admob/answer/9997589  
O MindMirror é **bem-estar / autoconhecimento**, não diagnóstico. Evite linguagem de “tratamento” na listagem da loja.

### 2.4 Aplicar IDs no projeto

**A) App ID no `app.json`** (plugin nativo):

```json
[
  "react-native-google-mobile-ads",
  {
    "androidAppId": "ca-app-pub-SEU_APP_ID~AQUI",
    "iosAppId": "ca-app-pub-SEU_APP_ID_IOS~AQUI"
  }
]
```

**B) Banner unit via EAS Secret** (recomendado — não commitar):

```bash
cd apps/mobile
npx eas-cli secret:create --name EXPO_PUBLIC_ADMOB_BANNER_ANDROID --value "ca-app-pub-SEU/UNIT_ID" --scope project
```

Opcional iOS:
```bash
npx eas-cli secret:create --name EXPO_PUBLIC_ADMOB_BANNER_IOS --value "ca-app-pub-SEU/UNIT_ID" --scope project
```

---

## 3. Política de privacidade (obrigatória)

1. Edite [`PRIVACY-POLICY.md`](./PRIVACY-POLICY.md):
   - Substitua `[INSERIR E-MAIL DE SUPORTE]` pelo seu e-mail
2. Publique em URL pública. Opções rápidas:
   - **GitHub Pages** (repo público → Settings → Pages)
   - **Notion** → Share → Publish to web
   - Site da MaggioTech
3. Guarde a URL — será pedida no Play Console

---

## 4. EAS Build

### 4.1 Instalar CLI e login

```bash
npm install -g eas-cli   # ou use npx eas-cli
eas login
```

### 4.2 Vincular projeto Expo

```bash
cd apps/mobile
eas init
```

Isso substitui o `projectId` placeholder em `app.json` pelo ID real do Expo.

### 4.3 Gerar AAB para teste interno

Na raiz do monorepo:

```bash
npm run build -w @mindmirror/core
cd apps/mobile
eas build --profile internal --platform android
```

- O EAS cria e guarda a **keystore de produção** na nuvem (não perca acesso à conta Expo).
- Ao terminar, baixe o `.aab` ou use `eas submit` (passo 7).

### Perfis disponíveis (`eas.json`)

| Perfil | Saída | Uso |
|--------|-------|-----|
| `development` | APK + dev client | Desenvolvimento |
| `preview` | APK | Teste direto no celular |
| `internal` | **AAB** | **Teste interno Play Store** |
| `production` | AAB | Produção pública |

---

## 5. Google Play Console — criar o app

1. **Criar app** → nome `MindMirror`
2. **Tipo:** App / **Gratuito**
3. **Política de privacidade:** URL do passo 3
4. **Categoria:** Saúde e fitness (ou Estilo de vida — escolha coerente com a descrição)

### 5.1 Ficha da loja (mínimo para teste interno)

- **Título:** MindMirror
- **Descrição curta** (80 chars): espelho mental para autoconhecimento com diário e check-ins locais
- **Descrição completa:** destaque privacidade (dados no dispositivo), IA local, aviso de não substituir profissional
- **Ícone:** 512×512 PNG (criar se ainda não existir em `apps/mobile/assets/`)
- **Screenshots:** mínimo 2 por tipo de dispositivo (phone)
- **E-mail de contato** e site (opcional)

### 5.2 Classificação de conteúdo

Responda o questionário com honestidade:
- App de bem-estar / diário pessoal
- Pode mencionar saúde mental de forma informativa
- Sem conteúdo violento ou sexual
- Anúncios: sim (AdMob)

### 5.3 Data Safety (Segurança dos dados)

Use este mapeamento com base no app atual:

| Pergunta | Resposta |
|----------|----------|
| Coleta dados? | **Sim** |
| Dados criptografados em trânsito? | Sim (HTTPS para ads/modelos) |
| Usuário pode pedir exclusão? | **Sim** — apagar dados no app |
| Conta obrigatória? | **Não** |

**Tipos de dados (declarar):**

| Tipo | Coletado | Compartilhado | Finalidade |
|------|----------|---------------|------------|
| Informações de saúde (humor, sono, diário) | Sim, **no dispositivo** | Não com MaggioTech | Funcionalidade do app |
| Arquivos de áudio (voz) | Sim, **no dispositivo** | Não | Diário por voz |
| Identificador de dispositivo / Advertising ID | Sim | Sim (Google AdMob) | Publicidade |
| Dados de diagnóstico (crashes) | Não (por padrão) | — | — |

> Os dados do diário **não saem do dispositivo** para servidores MaggioTech. No formulário, deixe claro que o processamento é **local**.

### 5.4 Declarações especiais

- **Saúde:** marque se o questionário pedir; descreva como ferramenta de bem-estar, não dispositivo médico
- **Anúncios:** sim, contém anúncios
- **Permissões sensíveis:** microfone (diário por voz), justificar na ficha

---

## 6. Upload e teste interno

### Opção A — Upload manual

1. Play Console → **Teste** → **Teste interno** → **Criar nova versão**
2. Envie o `.aab` do EAS
3. Adicione notas da versão
4. Adicione testadores (e-mails Google) na lista de testadores internos
5. **Revisar e publicar** na faixa interna

### Opção B — EAS Submit (após configurar)

```bash
cd apps/mobile
eas submit --platform android --profile internal
```

Requer **Service Account JSON** do Google Play API (Play Console → Configurações → Acesso à API).

---

## 7. Checklist antes de abrir para produção

- [ ] IDs AdMob reais (não teste)
- [ ] Política de privacidade publicada e link válido
- [ ] Testado em celular real: onboarding, diário, voz, download de modelos, anúncios, apagar dados
- [ ] Aviso de crise (CVV 188) funcionando
- [ ] Ícone e screenshots finais
- [ ] `versionCode` incrementado (EAS `autoIncrement` cuida disso)
- [ ] Revisar políticas AdMob para apps de saúde/bem-estar

---

## 8. Comandos úteis

```bash
# Build core + AAB teste interno
npm run build -w @mindmirror/core && npm run build:internal:android

# APK local standalone (teste rápido sem Play Store)
cd apps/mobile/android
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a \
  -x lintVitalAnalyzeRelease -x lintVitalRelease -x lintVitalReportRelease

# APK release local: android/app/build/outputs/apk/release/app-release.apk
```

---

## 9. Problemas comuns

| Problema | Solução |
|----------|---------|
| App abre tela vermelha / vazio | Usou APK **debug** sem Metro; use **release** ou AAB do EAS |
| Anúncios não aparecem | AdMob leva horas para ativar unidades novas; verifique IDs reais |
| Download de modelos falha | Celular precisa de Wi-Fi/dados; HuggingFace pode estar lento |
| Play rejeita por privacidade | URL da política inacessível ou Data Safety inconsistente |
| Build EAS falha Kotlin/ads | Manter `react-native-google-mobile-ads@16.0.0` (já fixado) |

---

## Próximo passo imediato

1. Criar conta **Play Developer** e **AdMob**
2. Publicar [`PRIVACY-POLICY.md`](./PRIVACY-POLICY.md) e obter URL
3. Rodar `eas login` + `eas init` + `eas build --profile internal --platform android`

Quando tiver os IDs do AdMob, atualize `app.json` e crie os secrets EAS (seção 2.4).
