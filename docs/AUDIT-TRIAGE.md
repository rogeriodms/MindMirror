# Triagem npm audit — MindMirror

Gerado em: 2026-07-02T22:07:28.780Z

## Resumo

- Low: 0
- Moderate: 9
- High: 19
- Critical: 1
- Total: 29

## Classificação

| Pacote | Severidade | Classificação | Fix disponível | Observação |
|--------|------------|---------------|----------------|------------|
| @expo/bunyan | moderate | transitivo Expo/dev tooling | expo@57.0.1 (major) |  |
| @expo/cli | high | transitivo Expo/dev tooling | expo@57.0.1 (major) |  |
| @expo/config | high | transitivo Expo/dev tooling | expo@57.0.1 (major) |  |
| @expo/config-plugins | high | transitivo Expo/dev tooling | expo@57.0.1 (major) |  |
| @expo/metro-config | high | transitivo Expo/dev tooling | expo@57.0.1 (major) |  |
| @expo/plist | high | transitivo Expo/dev tooling | expo@57.0.1 (major) |  |
| @expo/prebuild-config | high | transitivo Expo/dev tooling | expo@57.0.1 (major) |  |
| @expo/rudder-sdk-node | moderate | transitivo Expo/dev tooling | expo@57.0.1 (major) |  |
| @vitest/mocker | moderate | transitivo Expo/dev tooling | vitest@4.1.9 (major) |  |
| @xmldom/xmldom | high | monitorar | expo@57.0.1 (major) |  |
| ajv | moderate | monitorar | expo-dev-client@57.0.4 (major) |  |
| cacache | high | monitorar | expo@57.0.1 (major) |  |
| esbuild | moderate | monitorar | vitest@4.1.9 (major) |  |
| expo | high | transitivo Expo/dev tooling | expo@57.0.1 (major) |  |
| expo-asset | high | transitivo Expo/dev tooling | expo@57.0.1 (major) |  |
| expo-constants | high | transitivo Expo/dev tooling | expo@57.0.1 (major) |  |
| expo-dev-client | high | transitivo Expo/dev tooling | expo-dev-client@57.0.4 (major) |  |
| expo-dev-launcher | high | transitivo Expo/dev tooling | expo-dev-client@57.0.4 (major) |  |
| expo-linking | high | transitivo Expo/dev tooling | sim |  |
| expo-manifests | high | transitivo Expo/dev tooling | expo-dev-client@57.0.4 (major) |  |
| expo-notifications | high | transitivo Expo/dev tooling | expo-notifications@57.0.2 (major) |  |
| expo-router | high | transitivo Expo/dev tooling | sim |  |
| postcss | moderate | monitorar | expo@57.0.1 (major) |  |
| tar | high | monitorar | expo@57.0.1 (major) |  |
| uuid | moderate | monitorar | expo@57.0.1 (major) |  |
| vite | high | transitivo Expo/dev tooling | vitest@4.1.9 (major) |  |
| vite-node | moderate | transitivo Expo/dev tooling | vitest@4.1.9 (major) |  |
| vitest | critical | transitivo Expo/dev tooling | vitest@4.1.9 (major) |  |
| xcode | moderate | monitorar | expo@57.0.1 (major) |  |

## Decisão

- Não rodar `npm audit fix --force` antes do primeiro dev client: pode quebrar versões travadas do Expo SDK.
- Corrigir manualmente apenas vulnerabilidades críticas em runtime que não sejam transitivas de tooling.
- Reexecutar após build nativo e antes de qualquer beta externo.
