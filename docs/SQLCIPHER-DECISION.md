# Decisão: SQLCipher vs expo-sqlite

## Decisão atual (protótipo)

Continuar com **expo-sqlite** sem criptografia nativa para acelerar iteração do MVP.

## Motivos

- Funciona no Expo Go sem dev client customizado
- Menor complexidade de build Android/iOS
- Camada `DatabaseProvider` isolada em `apps/mobile/src/db/database.ts`

## Quando migrar para SQLCipher

- Uso pessoal prolongado com dados muito sensíveis
- Publicação em lojas com requisito de criptografia em repouso
- Necessidade de auditoria de segurança

## Plano de migração

1. Criar interface `DatabaseProvider` abstrata
2. Implementar `SqlCipherProvider` com dev client
3. Migrar dados com export/import local
4. Ativar por flag em `user_settings`

## Gatilho para beta

| Cenário | Decisão |
|---------|---------|
| Beta interno (time) | Manter `expo-sqlite` + PIN/biometria + export redigido |
| Beta externo (testadores) | Reavaliar SQLCipher ou dev client com DB criptografado |
| Publicação em loja | SQLCipher ou equivalente obrigatório na avaliação de segurança |

## Mitigações atuais (beta)

- Bloqueio por biometria/PIN na abertura
- Exportação controlada pelo usuário
- Sem telemetria de conteúdo
- Apagar todos os dados
