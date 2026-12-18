// Node 22: deterministic, dependency-free hand-in of the game's static files.
import { cpSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const source = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
if (output === resolve(source)) throw new Error('Choose an output directory separate from the repository.');
for (const folder of ['game', 'screenshots']) {
  const input = resolve(source, folder);
  if (output === input || output.startsWith(input + sep)) {
    throw new Error(`The output directory must be outside ${folder}/.`);
  }
}

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const images = readdirSync(join(source, 'screenshots')).filter(name => !name.startsWith('.'));
if (images.length < 3 || images.length > 4) throw new Error('screenshots/ must contain 3 or 4 real game renders.');
for (const image of images) {
  if (!lstatSync(join(source, 'screenshots', image)).isFile()) throw new Error(`Screenshot is not a plain file: ${image}`);
}

mkdirSync(output, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  rmSync(join(output, folder), { recursive: true, force: true });
  cpSync(join(source, folder), join(output, folder), { recursive: true });
}
rmSync(join(output, 'dossier.json'), { force: true });
const dossier = buildDossier(output, caps);
if (dossier.byteLength > 1572864) throw new Error('dossier.json exceeds the competition cap of 1.5 MiB.');
writeFileSync(join(output, 'dossier.json'), dossier);
