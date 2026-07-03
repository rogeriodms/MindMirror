# Integração com saúde e smartwatch — MindMirror

Correlacionar estado mental com dados físicos do smartwatch, sempre com consentimento granular e processamento local.

## Visão

```mermaid
flowchart TD
    watch[Smartwatch] --> osHealth[HealthKitOuHealthConnect]
    osHealth --> bridge[HealthBridgeNoApp]
    bridge --> normalize[NormalizadorDeMetricas]
    normalize --> db[health_snapshots]
    db --> correlate[MotorDeCorrelacao]
    emotional[emotional_metrics] --> correlate
    correlate --> insights[InsightsDeSaude]
    insights --> dashboard[Dashboard]
```

## Plataformas

### iOS — HealthKit

| Dado | HKQuantityType / HKCategoryType | Permissão |
|------|--------------------------------|-----------|
| Sono | `HKCategoryTypeIdentifierSleepAnalysis` | read |
| Passos | `HKQuantityTypeIdentifierStepCount` | read |
| FC repouso | `HKQuantityTypeIdentifierRestingHeartRate` | read |
| FC média | `HKQuantityTypeIdentifierHeartRate` | read |
| Exercício | `HKWorkoutType` | read |
| Minutos ativos | `HKQuantityTypeIdentifierAppleExerciseTime` | read |
| Energia ativa | `HKQuantityTypeIdentifierActiveEnergyBurned` | read |

**Biblioteca:** `react-native-health` ou módulo Expo custom (dev client).

### Android — Health Connect

| Dado | Record type | Permissão |
|------|-------------|-----------|
| Sono | `SleepSessionRecord` | read |
| Passos | `StepsRecord` | read |
| FC | `HeartRateRecord` | read |
| FC repouso | `RestingHeartRateRecord` | read |
| Exercício | `ExerciseSessionRecord` | read |
| Calorias | `TotalCaloriesBurnedRecord` | read |

**Biblioteca:** `react-native-health-connect` (Android 9+, Health Connect instalado).

### Wearables suportados indiretamente

Qualquer dispositivo que sincronize com HealthKit ou Health Connect:

- Apple Watch
- Samsung Galaxy Watch (via Samsung Health → Health Connect)
- Garmin (via Garmin Connect → Health Connect, limitado)
- Fitbit (via Google Health Connect)
- Xiaomi / Amazfit (via apps de terceiros → Health Connect)

**Nota:** O MindMirror não conecta diretamente ao relógio; usa as APIs de saúde do sistema.

## Fluxo de permissões

### Onboarding saúde (Fase 4 — tela dedicada)

1. Explicar benefício: "Correlacionar sono e exercício com seu humor"
2. Listar dados que serão lidos (nunca escritos)
3. Botão "Conectar dados de saúde"
4. Dialog nativo de permissões (HealthKit / Health Connect)
5. Usuário escolhe granularmente quais tipos autorizar
6. Salvar preferências em `user_settings.health_permissions`

### Configurações

- Ver quais permissões estão ativas
- Re-solicitar permissões revogadas
- Desconectar (para de sincronizar, não apaga histórico)
- Frequência de sync: manual, a cada abertura, 1x/dia em background

## Sincronização

### Estratégia

| Trigger | Ação |
|---------|------|
| App aberto (foreground) | Sync últimos 7 dias |
| Background fetch (1x/dia) | Sync dia anterior |
| Manual | Botão "Sincronizar agora" |
| Após check-in noite | Sync do dia para enriquecer correlação |

### Normalização

Todos os dados viram `health_snapshots` com schema unificado:

```typescript
interface HealthSnapshot {
  date: string;           // YYYY-MM-DD
  sleepHours: number | null;
  sleepStart: string | null;
  sleepEnd: string | null;
  steps: number | null;
  activeMinutes: number | null;
  restingHr: number | null;
  avgHr: number | null;
  workouts: Workout[];
  source: 'healthkit' | 'health_connect' | 'manual';
  syncedAt: string;
}
```

### Conflitos

- Se usuário registrou sono manual **e** smartwatch tem dados: smartwatch prevalece, manual fica como fallback
- Múltiplas fontes no mesmo dia: usar a de maior `synced_at`

## Correlações (Motor de saúde)

Heurísticas determinísticas (sem LLM) para MVP da Fase 4:

| Correlação | Condição | Mensagem exemplo |
|------------|----------|------------------|
| Sono × ansiedade | sono < 6h e ansiedade > 7 | "Nos dias com menos de 6h de sono, sua ansiedade média sobe ~2 pontos" |
| Treino × humor | ≥3 treinos/semana e humor ↑ | "Semanas com 3+ treinos: humor médio 25% maior" |
| FC repouso × stress | FC repouso alta + stress alto | "Seu stress tende a subir quando a FC de repouso está acima de X" |
| Passos × energia | correlação positiva | "Dias mais ativos costumam ter energia maior" |

Correlações com LLM (Fase 4+): insights narrativos multilíngues baseados nos dados acima.

## Ansiedade/estresse via smartwatch

**Escopo realista:**

- Apple Watch e alguns dispositivos expõem "stress" ou variabilidade cardíaca (HRV)
- Nem todos os relógios têm métrica de stress confiável
- **MVP Fase 4:** usar FC repouso e sono como proxies; stress direto do relógio se disponível
- **Análise verbal (Fase 3):** ansiedade inferida do conteúdo transcrito, não do tom de voz

## UI — Dashboard saúde

Novos elementos no dashboard (Fase 4):

- Gráfico sono (horas) × humor (overlay)
- Gráfico treinos/semana × energia
- Card: "Sua melhor combinação" (ex.: 7h sono + treino = humor 8.2)
- Card: "Alerta gentil" quando padrão negativo detectado

## Privacidade

- Dados de saúde **nunca** saem do dispositivo
- Não incluir em export por padrão (opt-in separado)
- "Apagar tudo" remove `health_snapshots`
- Logs de debug nunca contêm valores de saúde

## Implementação técnica

```
apps/mobile/src/health/
├── health-bridge.ts        # Interface unificada
├── healthkit-adapter.ts    # iOS
├── health-connect-adapter.ts # Android
├── sync-service.ts         # Orquestra sync
├── correlation-engine.ts   # Heurísticas
└── types.ts
```

```typescript
interface HealthBridge {
  isAvailable(): Promise<boolean>;
  requestPermissions(types: HealthDataType[]): Promise<PermissionResult>;
  getSleepSessions(from: Date, to: Date): Promise<SleepSession[]>;
  getSteps(from: Date, to: Date): Promise<StepCount[]>;
  getWorkouts(from: Date, to: Date): Promise<Workout[]>;
  getRestingHeartRate(from: Date, to: Date): Promise<HeartRateSample[]>;
}
```

## Testes

- Mock adapter para simulador (sem HealthKit/Health Connect)
- Fixture de 30 dias com sono/treino/humor para validar correlações
- Teste de permissão negada → app funciona normalmente sem saúde

## Critérios de aceite (Fase 4)

- [ ] Permissões solicitadas de forma granular
- [ ] Sync funciona em iOS (HealthKit) e Android (Health Connect)
- [ ] `health_snapshots` populado corretamente
- [ ] Dashboard mostra correlação sono × ansiedade
- [ ] App funciona sem smartwatch (modo manual)
- [ ] Mensagens de correlação traduzidas (pt/en/es)
- [ ] Nenhum dado de saúde enviado para rede

## Roadmap

1. **4a** — Sono automático + manual fallback
2. **4b** — Exercícios e passos
3. **4c** — FC repouso e correlações básicas
4. **4d** — Insights narrativos com IA local
5. **Futuro** — HRV/stress direto do relógio quando disponível
