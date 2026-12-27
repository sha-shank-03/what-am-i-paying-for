// @ts-check
// Turns the raw output of a batch of blind runs into one folder per run.
//   node runs/tools/collect.js <batch folder> <runs.json> <replies.json>
// runs.json:    [ { id, file, model, arm, rep } ]   the plan, written before the runs
// replies.json: [ { id, reply } ]                   what each run answered
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [, , batchDir, runsPath, repliesPath] = process.argv;
if (!batchDir || !runsPath || !repliesPath) {
  console.error('usage: node runs/tools/collect.js <batch folder> <runs.json> <replies.json>');
  process.exit(2);
}
const runs = JSON.parse(readFileSync(runsPath, 'utf8'));
const replies = new Map(JSON.parse(readFileSync(repliesPath, 'utf8')).map((/** @type {any} */ r) => [r.id, r.reply]));
let missing = 0;
for (const run of runs) {
  const dir = join(batchDir, run.id);
  mkdirSync(dir, { recursive: true });
  const reply = replies.get(run.id);
  writeFileSync(join(dir, 'meta.json'), `${JSON.stringify({ ...run, answered: typeof reply === 'string' }, null, 1)}\n`);
  if (typeof reply === 'string') writeFileSync(join(dir, 'reply.md'), reply.endsWith('\n') ? reply : `${reply}\n`);
  else missing++;
}
console.log(`${runs.length} runs, ${missing} without a reply`);
