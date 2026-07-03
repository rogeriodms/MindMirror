#!/usr/bin/env node
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;

const checks = [
  { name: 'eas.json', ok: () => existsSync(join(root, 'eas.json')) },
  { name: 'BETA-BUILD.md', ok: () => existsSync(join(root, 'docs/BETA-BUILD.md')) },
  { name: 'DEVICE-VALIDATION-LOG.md', ok: () => existsSync(join(root, 'docs/DEVICE-VALIDATION-LOG.md')) },
  { name: 'model-manager', ok: () => existsSync(join(root, 'apps/mobile/src/ai/model-manager.ts')) },
  { name: 'health correlations', ok: () => existsSync(join(root, 'packages/core/src/metrics/health-correlations.ts')) },
  { name: 'mock sqlite tests', ok: () => existsSync(join(root, 'apps/mobile/src/__tests__/helpers/mock-sqlite.ts')) },
  { name: 'repo tests', ok: () => existsSync(join(root, 'apps/mobile/src/__tests__/repositories.test.ts')) },
  { name: 'crisis resources', ok: () => existsSync(join(root, 'apps/mobile/src/features/crisis-resources.ts')) },
  { name: 'backup import', ok: () => existsSync(join(root, 'apps/mobile/src/features/import-data.ts')) },
  { name: 'transcription queue', ok: () => existsSync(join(root, 'apps/mobile/src/ai/transcription-queue.ts')) },
  { name: 'transcriber interface', ok: () => existsSync(join(root, 'apps/mobile/src/ai/transcriber.ts')) },
  { name: 'audit triage script', ok: () => existsSync(join(root, 'scripts/audit-triage.mjs')) },
  { name: 'mobile .env.example', ok: () => existsSync(join(root, 'apps/mobile/.env.example')) },
  { name: 'MONETIZATION.md', ok: () => existsSync(join(root, 'docs/MONETIZATION.md')) },
  { name: 'ThemeProvider', ok: () => existsSync(join(root, 'apps/mobile/src/theme/ThemeProvider.tsx')) },
  { name: 'AppHeader', ok: () => existsSync(join(root, 'apps/mobile/src/components/AppHeader.tsx')) },
  { name: 'AdBannerSlot', ok: () => existsSync(join(root, 'apps/mobile/src/ads/AdBannerSlot.tsx')) },
  { name: 'ad-config', ok: () => existsSync(join(root, 'apps/mobile/src/ads/ad-config.ts')) },
];

let failed = 0;
for (const check of checks) {
  const ok = check.ok();
  console.log(`${ok ? '✓' : '✗'} ${check.name}`);
  if (!ok) failed++;
}

try {
  execSync('npm run validate', { cwd: root, stdio: 'pipe' });
  console.log('✓ validate (MVP)');
} catch {
  console.log('✗ validate (MVP)');
  failed++;
}

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
if (pkg.scripts['validate:beta']) {
  console.log('✓ validate:beta script');
} else {
  console.log('✗ validate:beta script');
  failed++;
}

if (failed > 0) {
  console.error(`\n${failed} beta check(s) failed`);
  process.exit(1);
}

console.log('\nAll automated beta checks passed.');
console.log('Complete manual device checklist in docs/DEVICE-VALIDATION-LOG.md');
