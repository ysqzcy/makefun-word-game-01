// Hand-in for the word game: stage game/ and screenshots/ into the
// grader's output folder, then write the dossier the judge reads.
// Node 22 standard library only — no install, no build step, no network.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier } from './vendor/makefun-game.ts';

// Caps from the bounty gate: the dossier text budget, the screenshot
// limits, and the game tree limits the scorer enforces byte for byte.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
} as const;

// The folder this file lives in is the repository root.
function repoRoot(): string {
  return dirname(fileURLToPath(import.meta.url));
}

// Outside the grader MAKEFUN_OUTPUT_DIR stands in for /output.
function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  return fromEnv !== undefined && fromEnv !== '' ? fromEnv : '/output';
}

// Empty the destination (or create it) so a stale run never leaks in.
function prepareEmpty(dir: string): void {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}

// Fail fast with a plain message when a folder the hand-in needs is absent.
function requireFolder(root: string, name: string): void {
  if (!existsSync(join(root, name))) {
    throw new Error(`missing ${name}/ in ${root}: the hand-in needs game/ and screenshots/ beside main.ts`);
  }
}

// How many files sit under a folder, counting nested ones too.
function countFiles(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    total += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return total;
}

// Copy one top-level folder of the repository into the output folder.
function stageFolder(root: string, out: string, name: string): void {
  requireFolder(root, name);
  cpSync(join(root, name), join(out, name), { recursive: true });
  console.log(`staged ${name}/ (${countFiles(join(out, name))} files)`);
}

// Build the dossier from what was staged and write it beside them.
function writeDossier(out: string): void {
  const bytes = buildDossier(out, DOSSIER_CAPS);
  if (bytes.length === 0) throw new Error('buildDossier returned an empty dossier');
  writeFileSync(join(out, 'dossier.json'), bytes);
  console.log(`wrote dossier.json (${bytes.length} bytes)`);
}

function main(): void {
  const root = repoRoot();
  const out = outputDir();
  prepareEmpty(out);
  stageFolder(root, out, 'game');
  stageFolder(root, out, 'screenshots');
  writeDossier(out);
  console.log(`hand-in ready in ${out}`);
}

// A failed hand-in must fail loudly: exit non-zero, never a half output.
try {
  main();
} catch (err) {
  console.error(`hand-in failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
