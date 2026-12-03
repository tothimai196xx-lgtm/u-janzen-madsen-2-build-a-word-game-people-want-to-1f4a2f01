// Word Surgeon — the entry hand-in.
//
// The grader runs this file once, in a fresh container with the
// repository mounted read-only and an empty output directory waiting.
// Its whole job is to stage the two folders the entry is made of and
// ask the dossier library to describe them, so the judge can read the
// game from that dossier alone:
//
//   game/         the playable game, static files only
//   screenshots/  three or four real renders of the game being played
//
// Inside the grader the output directory is /output. Anywhere else,
// MAKEFUN_OUTPUT_DIR points at a scratch folder instead, so a local
// run never has to pretend to be the grader.
//
// Node 22 runs this file as it stands: standard library only, nothing
// to install, nothing to build.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier } from './vendor/makefun-game.ts';

/** The repository folders that make up the entry, staged in this order. */
const STAGED_FOLDERS = ['game', 'screenshots'] as const;

/** The dossier caps this bounty is graded against (its gate.json values). */
const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
} as const;

/** The repository root, found from this file so the working directory never matters. */
const repoRoot = dirname(fileURLToPath(import.meta.url));

/** Where the entry goes: /output in the grader, or MAKEFUN_OUTPUT_DIR elsewhere. */
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outDir, { recursive: true });

for (const folder of STAGED_FOLDERS) {
  cpSync(join(repoRoot, folder), join(outDir, folder), { recursive: true });
}

const dossier = buildDossier(outDir, DOSSIER_LIMITS);
writeFileSync(join(outDir, 'dossier.json'), dossier);

console.log(`handed in ${STAGED_FOLDERS.join(' + ')} -> ${outDir} (dossier.json, ${dossier.length} bytes)`);
