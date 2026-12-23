// Majapahit Kart — Golden Circuit: make.fun entrypoint (Node 22+, standard library only).
//
// The game is a single self-contained page in game/index.html (canvas pseudo-3D kart racer,
// no external loads, playable offline in desktop Chrome). This program hands the entry in:
// it copies game/ and screenshots/ from beside this file into the output directory
// (/output in the grader's container, or $MAKEFUN_OUTPUT_DIR locally) and writes
// dossier.json there with the vendored make.fun library, which summarises the entry for
// the judge and enforces the scorer's caps.
//
// Local check:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty: dossier text budget, at most 4 screenshots of
// 256 KiB each, and the game tree limits (file count, total bytes, path length).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyIntoOutput(name: string): void {
  const from = join(repoDir, name);
  const to = join(outputDir, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyIntoOutput('game');
copyIntoOutput('screenshots');

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Majapahit Kart: game, screenshots and dossier.json written to ${outputDir}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // The vendored builder stops at the first refusal; surface its reason plainly and
  // fail the run so a broken entry is never handed in silently.
  console.error(`Majapahit Kart: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
