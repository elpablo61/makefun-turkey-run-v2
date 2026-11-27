// main.ts — the entrypoint for Turkey Run: The Great Thanksgiving Escape.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json with buildDossier from
// vendor/makefun-game.ts. Node 22, standard library only, no network.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const REPO_DIR = new URL('.', import.meta.url).pathname;

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryTree(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  // Clear the previous run's output so both grader runs write the same bytes.
  for (const name of ['game', 'screenshots', 'dossier.json']) {
    const target = join(OUTPUT_DIR, name);
    if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  }
  cpSync(join(REPO_DIR, 'game'), join(OUTPUT_DIR, 'game'), { recursive: true });
  cpSync(join(REPO_DIR, 'screenshots'), join(OUTPUT_DIR, 'screenshots'), { recursive: true });
}

function writeDossier(): void {
  const dossier = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
  console.log(`Turkey Run entry written to ${OUTPUT_DIR} (dossier.json ${dossier.length} bytes)`);
}

copyEntryTree();
writeDossier();
