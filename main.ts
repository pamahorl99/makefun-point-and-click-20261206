// The Last Light of Marrow Bay — entry program (Node 22, standard library only).
// The game is plain static files under game/ (index.html and its ES modules, no
// library and no network request). This program hands it in: it copies game/ and
// screenshots/ from beside this file to /output (or MAKEFUN_OUTPUT_DIR outside the
// grader) and writes /output/dossier.json with the vendored make.fun library.
// It is deterministic: the same repository always writes the same bytes.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps for a game entry: at most 4 screenshots of 256 KiB, at most
// 993 files and directories in game/ totalling 48 MiB, and no path over 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function isFile(path: string): boolean {
  try {
    return lstatSync(path).isFile();
  } catch {
    return false;
  }
}

/** Every path under a directory, relative, in sorted order. */
function walkTree(root: string, rel = ''): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(join(root, rel), { withFileTypes: true })) {
    const child = rel === '' ? entry.name : `${rel}/${entry.name}`;
    if (entry.isDirectory()) found.push(...walkTree(root, child));
    else found.push(child);
  }
  return found.sort();
}

/**
 * The plain-English reasons buildDossier would refuse this entry, found by
 * walking game/ and screenshots/ ourselves: oversized or misnamed screenshots,
 * a missing index.html, a game tree over its caps. Only the first few of each
 * kind are listed; buildDossier stops at its first refusal anyway.
 */
function localRefusals(dir: string): string[] {
  const found: string[] = [];
  const gameDir = join(dir, 'game');
  if (!existsSync(join(gameDir, 'index.html')) || !isFile(join(gameDir, 'index.html'))) {
    found.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
  }
  const gameFiles = walkTree(gameDir);
  const gameBytes = gameFiles.reduce((sum, f) => sum + lstatSync(join(gameDir, f)).size, 0);
  if (gameFiles.length > 993) found.push(`dossier cap: game/ has ${gameFiles.length} files (max 993)`);
  if (gameBytes > 50331648) found.push(`dossier cap: game/'s files come to ${gameBytes} bytes (max 50331648)`);
  for (const f of gameFiles) {
    if (Buffer.byteLength(f) > 1000) found.push(`dossier cap: game/${f} is a path over 1000 bytes`);
  }
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    found.push('dossier: screenshots/ is missing (it holds the game\'s screenshots, the first by name the cover)');
  } else {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image');
    if (shots.length > 4) found.push(`dossier cap: screenshots/ has ${shots.length} files (max 4)`);
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (!isFile(path)) continue;
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters`);
      }
      if (lstatSync(path).size > 262144) found.push(`dossier cap: screenshots/${name} is over 256 KiB`);
      const head = readFileSync(path).subarray(0, 3);
      const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e;
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpeg) found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return found;
}

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
const gameFileCount = walkTree(join(outDir, 'game')).length;
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log(`dossier written to ${join(outDir, 'dossier.json')} (${gameFileCount} game files)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const reasons = localRefusals(outDir);
  const lines = ['main.ts: no dossier.json written: buildDossier refuses this entry'];
  for (const reason of reasons.slice(0, 12)) lines.push(`  ${reason}`);
  lines.push(`(buildDossier stopped at the first it met: ${err.message})`);
  console.error(lines.join('\n'));
  process.exitCode = 1;
}
