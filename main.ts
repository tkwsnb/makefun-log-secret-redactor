import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const LOCAL = new Uint8Array(256);
const DOMAIN = new Uint8Array(256);
const LETTER = new Uint8Array(256);
for (let c = 65; c <= 90; c++) LOCAL[c] = DOMAIN[c] = LETTER[c] = 1;
for (let c = 97; c <= 122; c++) LOCAL[c] = DOMAIN[c] = LETTER[c] = 1;
for (let c = 48; c <= 57; c++) LOCAL[c] = DOMAIN[c] = 1;
LOCAL[46] = LOCAL[95] = LOCAL[37] = LOCAL[43] = LOCAL[45] = 1;
DOMAIN[46] = DOMAIN[45] = 1;

function redactEmails(s) {
  const n = s.length;
  let pos = 0;
  let searchFrom = 0;
  const parts = [];

  for (;;) {
    const p = s.indexOf('@', searchFrom);
    if (p === -1) break;

    let localStart = p;
    while (localStart > pos && LOCAL[s.charCodeAt(localStart - 1)]) localStart--;
    if (localStart === p) {
      searchFrom = p + 1;
      continue;
    }

    let q = p + 1;
    while (q < n && DOMAIN[s.charCodeAt(q)]) q++;

    let dot = -1;
    for (let i = q - 3; i > p + 1; i--) {
      if (s.charCodeAt(i) === 46 && LETTER[s.charCodeAt(i + 1)] && LETTER[s.charCodeAt(i + 2)]) {
        dot = i;
        break;
      }
    }
    if (dot === -1) {
      searchFrom = p + 1;
      continue;
    }

    let end = dot + 3;
    while (end < q && LETTER[s.charCodeAt(end)]) end++;

    parts.push(s.slice(pos, localStart), '[EMAIL]');
    pos = end;
    searchFrom = end;
  }

  if (parts.length === 0) return s;
  parts.push(s.slice(pos));
  return parts.join('');
}

const name = readdirSync('/input').find((f) => f.endsWith('.in'));
const outPath = '/output/' + name.slice(0, -3) + '.out';
const afterKeys = readFileSync('/input/' + name, 'latin1')
  .replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-]*/g, '[KEY]');
const afterEmails = redactEmails(afterKeys);
const out = afterEmails
  .replace(/\b[0-9][0-9][0-9][0-9][- ]?[0-9][0-9][0-9][0-9][- ]?[0-9][0-9][0-9][0-9][- ]?[0-9][0-9][0-9][0-9]\b/g, '[CARD]');

const buf = Buffer.from(out, 'latin1');
try {
  writeFileSync(outPath, buf);
} catch (err) {
  if (err?.code !== 'ENOENT') throw err;
  mkdirSync('/output', { recursive: true });
  writeFileSync(outPath, buf);
}
