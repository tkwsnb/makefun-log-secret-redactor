import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const name = readdirSync('/input').find((f) => f.endsWith('.in'));
const outPath = '/output/' + name.slice(0, -3) + '.out';
const out = readFileSync('/input/' + name, 'latin1')
  .replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-]*/g, '[KEY]')
  .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]')
  .replace(/\b[0-9][0-9][0-9][0-9][- ]?[0-9][0-9][0-9][0-9][- ]?[0-9][0-9][0-9][0-9][- ]?[0-9][0-9][0-9][0-9]\b/g, '[CARD]');

try {
  writeFileSync(outPath, out, 'latin1');
} catch (err) {
  if (err?.code !== 'ENOENT') throw err;
  mkdirSync('/output', { recursive: true });
  writeFileSync(outPath, out, 'latin1');
}
