// @ts-check
// Lays out a batch of blind runs: one empty folder per run that holds a copy
// of one statement under a plain name, and a runs.json that lists the plan.
//   node runs/tools/plan.js <uploads folder> <spec.json> > runs.json
// spec.json: [ { file: "statement-us.csv", model: "haiku", arm: "code", reps: 3 } ]
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const [, , uploads, specPath] = process.argv;
const spec = JSON.parse(readFileSync(specPath, 'utf8'));
/** @type {any[]} */
const runs = [];
for (const s of spec) {
  const control = s.file.includes('-control.');
  const source = join(ROOT, 'pack', control ? 'control' : '', s.file);
  if (!existsSync(source)) throw new Error(`no such statement: ${source}`);
  const country = s.file.replace(/^statement-/, '').replace(/\..*$/, '');
  for (let rep = s.first ?? 1; rep < (s.first ?? 1) + s.reps; rep++) {
    const id = `${country}-${s.model}-${s.arm}-${rep}`;
    const dir = join(uploads, id);
    mkdirSync(dir, { recursive: true });
    const name = `statement${extname(s.file)}`;
    copyFileSync(source, join(dir, name));
    runs.push({ id, file: s.file, model: s.model, arm: s.arm, rep, path: join(dir, name) });
  }
}
process.stdout.write(`${JSON.stringify(runs, null, 1)}\n`);
