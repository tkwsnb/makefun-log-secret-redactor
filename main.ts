import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const isLocal = new Uint8Array(256);
const isDomain = new Uint8Array(256);
const isLetter = new Uint8Array(256);
for (let c = 65; c <= 90; c++) isLocal[c] = isDomain[c] = isLetter[c] = 1;
for (let c = 97; c <= 122; c++) isLocal[c] = isDomain[c] = isLetter[c] = 1;
for (let c = 48; c <= 57; c++) isLocal[c] = isDomain[c] = 1;
isLocal[46] = isLocal[95] = isLocal[37] = isLocal[43] = isLocal[45] = 1;
isDomain[46] = isDomain[45] = 1;

function redactEmails(text) {
  const len = text.length;
  let cursor = 0;
  let searchIdx = 0;
  let chunks = null;
  for (;;) {
    const at = text.indexOf('@', searchIdx);
    if (at === -1) break;
    let start = at;
    while (start > cursor && isLocal[text.charCodeAt(start - 1)]) start--;
    if (start === at) {
      searchIdx = at + 1;
      continue;
    }
    let domainEnd = at + 1;
    while (domainEnd < len && isDomain[text.charCodeAt(domainEnd)]) domainEnd++;
    let dotIdx = -1;
    for (let i = domainEnd - 3; i > at + 1; i--) {
      if (text.charCodeAt(i) === 46 && isLetter[text.charCodeAt(i + 1)] && isLetter[text.charCodeAt(i + 2)]) {
        dotIdx = i;
        break;
      }
    }
    if (dotIdx === -1) {
      searchIdx = at + 1;
      continue;
    }
    let matchEnd = dotIdx + 3;
    while (matchEnd < domainEnd && isLetter[text.charCodeAt(matchEnd)]) matchEnd++;
    if (chunks === null) chunks = [];
    chunks.push(text.slice(cursor, start), '[EMAIL]');
    cursor = searchIdx = matchEnd;
  }
  if (chunks === null) return text;
  chunks.push(text.slice(cursor));
  return chunks.join('');
}

const inputName = readdirSync('/input').find((f) => f.endsWith('.in'));
const outPath = '/output/' + inputName.slice(0, -3) + '.out';
const outBuf = Buffer.from(
  redactEmails(
    readFileSync('/input/' + inputName, 'latin1')
      .replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-][A-Za-z0-9_-]*/g, '[KEY]')
  ).replace(/\b[0-9][0-9][0-9][0-9][- ]?[0-9][0-9][0-9][0-9][- ]?[0-9][0-9][0-9][0-9][- ]?[0-9][0-9][0-9][0-9]\b/g, '[CARD]'),
  'latin1'
);
try {
  writeFileSync(outPath, outBuf);
} catch (err) {
  if (err?.code !== 'ENOENT') throw err;
  mkdirSync('/output', { recursive: true });
  writeFileSync(outPath, outBuf);
}
