import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const npm = process.env.npm_execpath;
if (!npm) throw new Error('Run with npm run audit:release');
const hash = createHash('sha256').update(readFileSync('package-lock.json')).digest('hex');
const result = spawnSync(process.execPath, [npm, 'audit', '--package-lock-only', '--ignore-scripts', '--json'],
  { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
if (result.error) throw result.error;
const counts = JSON.parse(result.stdout).metadata?.vulnerabilities;
if (!counts || !Number.isInteger(counts.total)) throw new Error('Incomplete audit. Previous reports kept.');
mkdirSync('.release', { recursive: true });
const path = `.release/audit-${hash.slice(0, 12)}.json`;
writeFileSync(path, result.stdout);
console.log(path, counts);
// Recording evidence must never turn an audit failure into a pass.
process.exitCode = result.status ?? 1;
