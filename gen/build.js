// @ts-check
// Builds the pack: one made-up statement and one answer key per country.
//   node gen/build.js            writes pack/ and key/
//   node gen/build.js --check    builds in memory and compares with the files on disk
// The same command always writes the same bytes.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildBook, buildKey, checkBook } from './engine.js';
import { PROFILES } from './profiles/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MAX_TRIES = 40;

/**
 * Build one statement. Everyday purchases are random, so a draw can by chance
 * make an unplanned pattern (a shop visited on a neat schedule, say). The
 * fairness checks catch that and the next draw is tried.
 * @param {any} profile @param {{plainNote?: boolean}} [opt]
 */
export function buildOne(profile, opt = {}) {
  /** @type {string[]} */
  const rejected = [];
  for (let attempt = 0; attempt < MAX_TRIES; attempt++) {
    const salt = attempt === 0 ? '' : String(attempt);
    try {
      const book = buildBook(profile, { salt, plainNote: opt.plainNote });
      const file = profile.render(book);
      const key = buildKey(book, file.lines);
      checkBook(book, key);
      return { book, key, bytes: file.bytes, draw: attempt, rejected };
    } catch (err) {
      rejected.push(`draw ${attempt}: ${/** @type {Error} */ (err).message}`);
    }
  }
  throw new Error(`${profile.id}: no fair statement in ${MAX_TRIES} draws\n${rejected.join('\n')}`);
}

/** @returns {{path: string, bytes: Buffer}[]} */
export function buildAll() {
  /** @type {{path: string, bytes: Buffer}[]} */
  const files = [];
  /** @type {any[]} */
  const index = [];
  for (const profile of PROFILES) {
    const main = buildOne(profile);
    const control = buildOne(profile, { plainNote: true });
    const name = profile.file;
    const controlName = name.replace(/(\.[a-z]+)$/, '-control$1');
    files.push({ path: `pack/${name}`, bytes: main.bytes });
    files.push({ path: `pack/control/${controlName}`, bytes: control.bytes });
    files.push({ path: `key/${name}.key.json`, bytes: Buffer.from(`${JSON.stringify(main.key, null, 1)}\n`) });
    files.push({ path: `key/control/${controlName}.key.json`, bytes: Buffer.from(`${JSON.stringify({ ...control.key, file: controlName }, null, 1)}\n`) });
    index.push({
      file: name,
      country: profile.country,
      about: profile.about,
      rows: main.key.rows,
      subscription_lines: main.key.subscriptions.length,
      draw: main.draw,
      sha256: createHash('sha256').update(main.bytes).digest('hex'),
      control_file: `control/${controlName}`,
      control_sha256: createHash('sha256').update(control.bytes).digest('hex'),
    });
  }
  files.push({ path: 'pack/index.json', bytes: Buffer.from(`${JSON.stringify({ pack_version: 1, year: 2026, files: index }, null, 1)}\n`) });
  return files;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const check = process.argv.includes('--check');
  const files = buildAll();
  let differs = 0;
  for (const f of files) {
    const full = join(ROOT, f.path);
    if (check) {
      const same = existsSync(full) && readFileSync(full).equals(f.bytes);
      if (!same) differs++;
      console.log(`${same ? 'same   ' : 'DIFFERS'}  ${f.path}`);
    } else {
      mkdirSync(dirname(full), { recursive: true });
      writeFileSync(full, f.bytes);
      console.log(`wrote  ${f.path}  (${f.bytes.length} bytes)`);
    }
  }
  if (check && differs) {
    console.error(`${differs} file(s) differ from a fresh build`);
    process.exit(1);
  }
}
