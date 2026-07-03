# Política de Privacidade — MindMirror

**Última atualização:** 3 de julho de 2026  
**Responsável:** MaggioTech  
**Contato:** [INSERIR E-MAIL DE SUPORTE]  
**Pacote Android:** `com.maggiotech.mindmirror`

> **Como usar este documento:** publique este texto em uma URL pública acessível (site, GitHub Pages, Notion público, etc.) e informe o link no Google Play Console em **Política de privacidade**.

---

## 1. Resumo

O **MindMirror** é um aplicativo de autoconhecimento e organização pessoal. Seus registros (diário, check-ins, métricas e insights) são processados **principalmente no seu dispositivo**. Não vendemos seus dados pessoais.

O app **não substitui** avaliação, diagnóstico ou tratamento por profissionais de saúde mental.

---

## 2. Dados que coletamos e como usamos

### 2.1 Dados que você cria no app (armazenados localmente)

| Dado | Finalidade | Onde fica |
|------|------------|-----------|
| Entradas de diário (texto) | Registro pessoal e análise reflexiva | Apenas no dispositivo (SQLite) |
| Gravações de voz do diário | Transcrição local para texto | Arquivo de áudio no dispositivo; texto transcrito localmente |
| Check-ins (humor, sono, energia, etc.) | Acompanhamento pessoal | Apenas no dispositivo |
| Insights gerados pela IA | Apoio ao autoconhecimento | Apenas no dispositivo |
| Embeddings / memória semântica | Busca e correlação entre registros | Apenas no dispositivo |
| Configurações (idioma, lembretes, tema) | Funcionamento do app | Apenas no dispositivo |
| PIN / preferência de biometria | Proteção do app | Secure Store / Keychain do sistema |

**Não enviamos** o conteúdo do seu diário, transcrições ou check-ins para servidores da MaggioTech.

### 2.2 Processamento de IA no dispositivo

Para análise de texto, memória semântica e transcrição de voz, o app pode baixar **modelos de inteligência artificial** (arquivos grandes, ~1 GB no total) de repositórios públicos (ex.: Hugging Face) na **primeira utilização** ou quando necessário. Esse download ocorre entre seu dispositivo e o provedor do arquivo; a MaggioTech não recebe o conteúdo dos seus textos nesse processo.

Todo o processamento de IA ocorre **localmente** após o download dos modelos.

### 2.3 Dados enviados a terceiros

| Terceiro | Dado | Finalidade |
|----------|------|------------|
| **Google AdMob** | Identificador de publicidade (Advertising ID), dados técnicos do dispositivo, interações com anúncios | Exibição de banners em telas principais |
| **Google (UMP)** | Preferências de consentimento de anúncios | Conformidade com privacidade de anúncios (quando aplicável) |
| **Provedor de modelos (Hugging Face)** | Endereço IP, metadados de download | Download dos modelos de IA |

Não utilizamos analytics de terceiros além do necessário para anúncios.

### 2.4 O que **não** coletamos

- Não exigimos criação de conta
- Não sincronizamos dados na nuvem
- Não acessamos seus contatos, SMS ou galeria de fotos
- Não vendemos dados pessoais

---

## 3. Permissões do aplicativo

| Permissão | Motivo |
|-----------|--------|
| Microfone | Diário por voz (opcional) |
| Notificações | Lembretes de check-in configuráveis por você |
| Biometria / impressão digital | Bloqueio opcional do app |
| Internet | Download de modelos de IA e carregamento de anúncios |

---

## 4. Anúncios

O MindMirror exibe **banners publicitários** apenas em telas principais (início, histórico, painel e configurações). **Não exibimos anúncios** durante check-ins, criação/edição de diário, onboarding ou momentos de crise.

Você pode ajustar a preferência de **anúncios personalizados** nas configurações do app. Os anúncios em si não podem ser desativados, pois sustentam a disponibilidade gratuita do aplicativo.

Para mais informações sobre como o Google usa dados em anúncios: https://policies.google.com/technologies/ads

---

## 5. Retenção e exclusão

- Seus dados permanecem no dispositivo até você **apagá-los** nas configurações do app (“Apagar todos os dados”) ou **desinstalar** o aplicativo.
- Você pode **exportar** seus dados em JSON pelas configurações.
- Modelos de IA baixados ficam no armazenamento interno do app e são removidos ao desinstalar.

---

## 6. Segurança

- Dados armazenados em banco SQLite local
- Opção de bloqueio por PIN ou biometria
- Processamento de IA offline após download dos modelos
- Não transmitimos conteúdo sensível do diário para nossos servidores

Nenhum método de armazenamento é 100% seguro; recomendamos manter o bloqueio do app ativado em dispositivos compartilhados.

---

## 7. Menores de idade

O MindMirror não é direcionado a menores de 13 anos. Não coletamos intencionalmente dados de crianças.

---

## 8. Seus direitos

Dependendo da sua jurisdição (incluindo LGPD), você pode solicitar informações sobre o tratamento de dados. Como os dados ficam no dispositivo, a forma mais direta de exercer controle é exportar ou apagar seus dados no app.

Para dúvidas: **[INSERIR E-MAIL DE SUPORTE]**

---

## 9. Alterações nesta política

Podemos atualizar esta política. A data da última atualização será revisada no topo do documento. O uso continuado do app após alterações constitui aceite da versão atualizada.

---

## 10. Aviso de saúde mental

O MindMirror é uma ferramenta de autoconhecimento e organização pessoal. **Não fornece diagnóstico médico ou psicológico.** Em situação de crise, busque ajuda profissional. No Brasil: **CVV 188** (24h).
