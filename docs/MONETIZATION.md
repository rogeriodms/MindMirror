# Monetização — MindMirror

## Estratégia

O MindMirror é um app de **bem-estar mental**. A monetização usa **banners AdMob** apenas em telas principais:

- Home, Histório, Dashboard, Configurações

**Sem anúncios** em:

- Check-ins (manhã, noite, rápido)
- Diário (criar, editar, voz)
- Onboarding
- Tela de crise
- Bloqueio PIN/biometria

Interstitials e rewarded ads ficam fora do escopo inicial.

## Setup AdMob

1. Crie conta em [Google AdMob](https://admob.google.com/)
2. Registre o app Android: `com.maggiotech.mindmirror`
3. Crie unidade **Banner** e copie os IDs para `.env`:

```env
EXPO_PUBLIC_ADMOB_BANNER_ANDROID=ca-app-pub-XXXX/YYYY
EXPO_PUBLIC_ADMOB_BANNER_IOS=ca-app-pub-XXXX/YYYY
```

4. Substitua os App IDs de teste em `apps/mobile/app.json` pelos IDs reais do AdMob.

## Desenvolvimento

- **Expo Go:** anúncios não carregam (módulo nativo ausente) — o app funciona sem banner.
- **Dev client / EAS build:** necessário para testar ads reais.

```bash
npm run build:dev:android
npm run dev:client
```

## Privacidade

- Toggle em Configurações → Privacidade de anúncios
- `ads_personalized` — anúncios personalizados (desligado por padrão)
- Anúncios **não podem ser desativados** (sustentam o app gratuito)

Revise as [políticas AdMob para apps de saúde](https://support.google.com/admob/answer/9997589) antes de publicar.

Publicação: ver [`PLAY-STORE-RELEASE.md`](./PLAY-STORE-RELEASE.md) e [`PRIVACY-POLICY.md`](./PRIVACY-POLICY.md).

## Arquivos

| Arquivo | Função |
|---------|--------|
| `src/ads/ad-config.ts` | IDs e rotas permitidas |
| `src/ads/AdBannerSlot.tsx` | Banner + init SDK |
| `src/ads/useAdsEnabled.ts` | Flags das settings |
| `src/components/Screen.tsx` | `showAds` prop |
