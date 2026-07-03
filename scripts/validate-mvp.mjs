#!/usr/bin/env node
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;

const checks = [
  { name: 'package.json', ok: () => existsSync(join(root, 'package.json')) },
  { name: 'mobile app', ok: () => existsSync(join(root, 'apps/mobile/app/_layout.tsx')) },
  { name: 'SQLite database', ok: () => existsSync(join(root, 'apps/mobile/src/db/database.ts')) },
  { name: 'migrations v2', ok: () => existsSync(join(root, 'apps/mobile/src/db/migrations/v2.ts')) },
  { name: 'migrations v3 FTS', ok: () => existsSync(join(root, 'apps/mobile/src/db/migrations/v3.ts')) },
  { name: 'insights repo', ok: () => existsSync(join(root, 'apps/mobile/src/repositories/insights-repository.ts')) },
  { name: 'summaries repo', ok: () => existsSync(join(root, 'apps/mobile/src/repositories/summaries-repository.ts')) },
  { name: 'index calculator', ok: () => existsSync(join(root, 'packages/core/src/metrics/index-calculator.ts')) },
  { name: 'local AI provider', ok: () => existsSync(join(root, 'apps/mobile/src/ai/local-ai-provider.ts')) },
  { name: 'PIN unlock', ok: () => existsSync(join(root, 'apps/mobile/src/security/PinUnlock.tsx')) },
  { name: 'health bridge', ok: () => existsSync(join(root, 'apps/mobile/src/health/health-bridge.ts')) },
  { name: 'voice screen', ok: () => existsSync(join(root, 'apps/mobile/app/journal/voice.tsx')) },
  { name: 'validation doc', ok: () => existsSync(join(root, 'docs/VALIDATION.md')) },
];

let failed = 0;
for (const check of checks) {
  const ok = check.ok();
  console.log(`${ok ? '✓' : '✗'} ${check.name}`);
  if (!ok) failed++;
}

try {
  execSync('npm run typecheck', { cwd: root, stdio: 'pipe' });
  console.log('✓ typecheck');
} catch {
  console.log('✗ typecheck');
  failed++;
}

try {
  execSync('npm run test', { cwd: root, stdio: 'pipe' });
  console.log('✓ tests');
} catch {
  console.log('✗ tests');
  failed++;
}

const validationDoc = readFileSync(join(root, 'docs/VALIDATION.md'), 'utf8');
if (validationDoc.includes('## Validação automatizada')) {
  console.log('✓ validation doc updated');
} else {
  console.log('✗ validation doc missing automated section');
  failed++;
}

if (failed > 0) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}

console.log('\nAll automated MVP checks passed.');
console.log('Manual device testing still required — see docs/VALIDATION.md');
