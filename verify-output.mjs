// Checks the exact hand-in bytes after capture.mjs has produced the four JPEGs.
import { mkdtempSync, readdirSync, readFileSync, statSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { buildDossier } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const scratch = mkdtempSync(join(tmpdir(), 'ward-pin-verify-'));
const caps = { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000 };
function hashes(dir, rel = '') {
  return readdirSync(join(dir, rel), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name, 'en')).flatMap(entry => {
    const path = join(rel, entry.name);
    assert(!entry.isSymbolicLink(), `Symlink ${path}`);
    return entry.isDirectory() ? hashes(dir, path) : [[path, createHash('sha256').update(readFileSync(join(dir, path))).digest('hex')]];
  });
}
function jpegDimensions(bytes) {
  assert.equal(bytes.readUInt16BE(0), 0xffd8, 'JPEG start marker');
  assert.equal(bytes.readUInt16BE(bytes.length - 2), 0xffd9, 'JPEG end marker');
  let cursor = 2;
  while (cursor < bytes.length) {
    assert.equal(bytes[cursor++], 0xff, 'JPEG marker');
    while (bytes[cursor] === 0xff) cursor++;
    const marker = bytes[cursor++];
    if (marker === 0xd9 || marker === 0xda) break;
    const length = bytes.readUInt16BE(cursor);
    if ([0xc0, 0xc1, 0xc2].includes(marker)) return [bytes.readUInt16BE(cursor + 5), bytes.readUInt16BE(cursor + 3)];
    cursor += length;
  }
  throw new Error('JPEG dimensions not found');
}

try {
  for (const name of ['first', 'second']) {
    const result = spawnSync(process.execPath, [join(root, 'main.ts')], { cwd: root, env: { ...process.env, MAKEFUN_OUTPUT_DIR: join(scratch, name) }, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr || 'main.ts failed');
  }
  const output = join(scratch, 'first');
  assert.deepEqual(hashes(output), hashes(join(scratch, 'second')), 'Two main.ts runs must produce identical bytes');
  assert.deepEqual(readFileSync(join(output, 'dossier.json')), Buffer.from(buildDossier(output, caps)), 'Rebuilt dossier byte match');
  for (const file of readdirSync(join(output, 'screenshots'))) {
    const image = readFileSync(join(output, 'screenshots', file));
    const size = jpegDimensions(image);
    assert(image.length <= 262144, `${file}: maximum 256 KiB`);
    assert(Math.max(...size) <= 1280 && Math.min(...size) >= 480, `${file}: screenshot dimensions`);
    console.log(`${file}: ${size.join('×')}, ${image.length} bytes`);
  }
  assert(statSync(join(output, 'dossier.json')).size <= 1572864);
  console.log(`PASS: ${hashes(output).length} output files identical across two builds; rebuilt dossier byte-identical; screenshot limits pass.`);
} finally { rmSync(scratch, { recursive: true, force: true }); }
