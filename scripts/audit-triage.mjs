#!/usr/bin/env node
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const outPath = join(root, 'docs/AUDIT-TRIAGE.md');

let audit;
try {
  const raw = execSync('npm audit --json', { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  audit = JSON.parse(raw);
} catch (e) {
  const raw = e.stdout?.toString() || '{}';
  audit = JSON.parse(raw);
}

const vulnerabilities = Object.values(audit.vulnerabilities ?? {});
const counts = audit.metadata?.vulnerabilities ?? {};

function classify(vuln) {
  const via = Array.isArray(vuln.via) ? vuln.via : [];
  const names = [vuln.name, ...via.map((v) => (typeof v === 'string' ? v : v.name))].filter(Boolean);
  const chain = names.join(' > ');
  const expoTransit = /expo|metro|babel|vite|vitest|typescript|eslint/i.test(chain);
  const devOnly = vuln.dev === true || /vitest|vite|typescript|eslint|tsup|babel/i.test(chain);
  if (vuln.severity === 'critical' && !devOnly) return 'revisar antes do beta';
  if (expoTransit) return 'transitivo Expo/dev tooling';
  if (devOnly) return 'dev-only';
  return 'monitorar';
}

const lines = [
  '# Triagem npm audit — MindMirror',
  '',
  `Gerado em: ${new Date().toISOString()}`,
  '',
  '## Resumo',
  '',
  `- Low: ${counts.low ?? 0}`,
  `- Moderate: ${counts.moderate ?? 0}`,
  `- High: ${counts.high ?? 0}`,
  `- Critical: ${counts.critical ?? 0}`,
  `- Total: ${counts.total ?? vulnerabilities.length}`,
  '',
  '## Classificação',
  '',
  '| Pacote | Severidade | Classificação | Fix disponível | Observação |',
  '|--------|------------|---------------|----------------|------------|',
];

for (const vuln of vulnerabilities.sort((a, b) => String(a.name).localeCompare(String(b.name)))) {
  const fix = vuln.fixAvailable
    ? typeof vuln.fixAvailable === 'object'
      ? `${vuln.fixAvailable.name ?? 'sim'}@${vuln.fixAvailable.version ?? '?'}${vuln.fixAvailable.isSemVerMajor ? ' (major)' : ''}`
      : 'sim'
    : 'não';
  lines.push(`| ${vuln.name} | ${vuln.severity} | ${classify(vuln)} | ${fix} | ${vuln.title ?? ''} |`);
}

lines.push(
  '',
  '## Decisão',
  '',
  '- Não rodar `npm audit fix --force` antes do primeiro dev client: pode quebrar versões travadas do Expo SDK.',
  '- Corrigir manualmente apenas vulnerabilidades críticas em runtime que não sejam transitivas de tooling.',
  '- Reexecutar após build nativo e antes de qualquer beta externo.',
);

writeFileSync(outPath, `${lines.join('\n')}\n`);
console.log(`Audit triage written to ${outPath}`);
