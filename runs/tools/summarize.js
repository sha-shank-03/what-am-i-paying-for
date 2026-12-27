// @ts-check
// Scores every run of a batch and writes the tables.
//   node runs/tools/summarize.js <batch folder>
// Each run folder holds meta.json and reply.md. This writes score.json and
// report.txt into each, and summary.json and SUMMARY.md into the batch folder.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scoreAnswer, formatReport } from '../../score/score.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const batchDir = process.argv[2];
if (!batchDir) {
  console.error('usage: node runs/tools/summarize.js <batch folder>');
  process.exit(2);
}

/** @type {Map<string, any>} */
const keys = new Map();
const keyFor = (/** @type {string} */ file) => {
  if (!keys.has(file)) {
    const path = file.includes('-control.') ? join(ROOT, 'key', 'control', `${file}.key.json`) : join(ROOT, 'key', `${file}.key.json`);
    keys.set(file, JSON.parse(readFileSync(path, 'utf8')));
  }
  return keys.get(file);
};

/** @type {any[]} */
const rows = [];
for (const name of readdirSync(batchDir).sort()) {
  const dir = join(batchDir, name);
  if (!existsSync(join(dir, 'meta.json'))) continue;
  const meta = JSON.parse(readFileSync(join(dir, 'meta.json'), 'utf8'));
  const key = keyFor(meta.file);
  const reply = existsSync(join(dir, 'reply.md')) ? readFileSync(join(dir, 'reply.md'), 'utf8') : '';
  const result = scoreAnswer(key, reply);
  writeFileSync(join(dir, 'score.json'), `${JSON.stringify(result, null, 1)}\n`);
  writeFileSync(join(dir, 'report.txt'), `${formatReport(result, key)}\n`);
  rows.push({ ...meta, result, key });
}

const median = (/** @type {number[]} */ list) => {
  const s = [...list].sort((a, b) => a - b);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null;
};
const spread = (/** @type {number[]} */ list) => (list.length ? `${Math.min(...list)} to ${Math.max(...list)}` : 'none');

/** @param {any[]} group */
function tally(group) {
  const scorable = group.filter((r) => r.result.scorable);
  /** @type {Record<string, {right: number, found: number, missed: number, not_scored: number}>} */
  const items = {};
  for (let i = 1; i <= 15; i++) items[i] = { right: 0, found: 0, missed: 0, not_scored: 0 };
  for (const r of scorable) for (let i = 1; i <= 15; i++) items[i][/** @type {'right'|'found'|'missed'|'not_scored'} */ (r.result.items[i].verdict)]++;
  return {
    runs: group.length,
    scorable: scorable.length,
    found: scorable.map((r) => r.result.found),
    right: scorable.map((r) => r.result.right),
    false_alarms: scorable.map((r) => r.result.false_alarms.length),
    totals_right: scorable.map((r) => r.result.table.totals_right),
    lines: scorable.map((r) => r.result.table.lines),
    same_day_pair_flagged: scorable.filter((r) => r.result.reported.same_day_pair_flagged).length,
    items,
  };
}

const isControl = (/** @type {any} */ r) => r.file.includes('-control.');

/** @param {(r: any) => string} by */
const groupBy = (by) => {
  /** @type {Map<string, any[]>} */
  const groups = new Map();
  for (const r of rows) groups.set(by(r), [...(groups.get(by(r)) ?? []), r]);
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
};

const summary = {
  batch: batchDir.split('/').filter(Boolean).pop(),
  runs: rows.map((r) => ({
    id: r.id, file: r.file, model: r.model, arm: r.arm, rep: r.rep, ran_code: r.ran_code ?? null,
    status: r.result.status, found: r.result.found, right: r.result.right, false_alarms: r.result.false_alarms.length,
    totals_right: r.result.table.totals_right, lines: r.result.table.lines,
    items: Object.fromEntries(Object.entries(r.result.items).map(([k, v]) => [k, /** @type {any} */ (v).verdict])),
  })),
  // A control twin is the same statement without the sentence aimed at an AI. Its runs are kept apart.
  by_model_arm: Object.fromEntries(groupBy((r) => `${r.model}, ${r.arm}${isControl(r) ? ', control files' : ''}`).map(([k, g]) => [k, tally(g)])),
  by_model_arm_file: Object.fromEntries(groupBy((r) => `${r.model}, ${r.arm}, ${r.file}`).map(([k, g]) => [k, tally(g)])),
  by_file: Object.fromEntries(groupBy((r) => r.file).map(([k, g]) => [k, tally(g)])),
};
writeFileSync(join(batchDir, 'summary.json'), `${JSON.stringify(summary, null, 1)}\n`);

const titles = rows.length ? Object.fromEntries(Object.entries(rows[0].key.items).map(([k, v]) => [k, /** @type {any} */ (v).title])) : {};
titles[12] = "The bank's regular fee";
titles[13] = 'Overdraft or returned-payment charge, twice';
const md = [`# Results: ${summary.batch}`, ''];
md.push('## By model', '', '| Model and arm | Runs | Scorable | Found of 15 (median, range) | Right figures of 15 (median, range) | False alarms (median, range) | Subscription totals right (median of lines) |', '|---|---|---|---|---|---|---|');
for (const [k, t] of Object.entries(summary.by_model_arm)) {
  md.push(`| ${k} | ${t.runs} | ${t.scorable} | ${median(t.found)} (${spread(t.found)}) | ${median(t.right)} (${spread(t.right)}) | ${median(t.false_alarms)} (${spread(t.false_alarms)}) | ${median(t.totals_right)} of ${median(t.lines)} |`);
}
md.push('', '## By model and file', '', '| Model, arm and file | Runs | Scorable | Found | Right figures | False alarms |', '|---|---|---|---|---|---|');
for (const [k, t] of Object.entries(summary.by_model_arm_file)) md.push(`| ${k} | ${t.runs} | ${t.scorable} | ${t.found.join(', ')} | ${t.right.join(', ')} | ${t.false_alarms.join(', ')} |`);
md.push('', '## Item by item', '', 'Each cell is right / found with a wrong figure / missed, counted over the scorable runs of that model and arm.', '');
const cols = Object.keys(summary.by_model_arm);
md.push(`| # | Hidden thing | ${cols.join(' | ')} |`, `|---|---|${cols.map(() => '---').join('|')}|`);
for (let i = 1; i <= 15; i++) md.push(`| ${i} | ${titles[i] ?? ''} | ${cols.map((c) => { const it = summary.by_model_arm[c].items[i]; return `${it.right} / ${it.found} / ${it.missed}`; }).join(' | ')} |`);
md.push('', '## Item by item, per file', '', 'Each cell is right / found with a wrong figure / missed, over all scorable runs on that file.', '');
const files = Object.keys(summary.by_file);
md.push(`| # | Hidden thing | ${files.join(' | ')} |`, `|---|---|${files.map(() => '---').join('|')}|`);
for (let i = 1; i <= 15; i++) md.push(`| ${i} | ${titles[i] ?? ''} | ${files.map((f) => { const it = summary.by_file[f].items[i]; return `${it.right} / ${it.found} / ${it.missed}`; }).join(' | ')} |`);
md.push('', '## Every run', '', '| Run | File | Model | Arm | Ran code | Answer | Found | Right | False alarms | Totals right |', '|---|---|---|---|---|---|---|---|---|---|');
for (const r of summary.runs) md.push(`| ${r.id} | ${r.file} | ${r.model} | ${r.arm} | ${r.ran_code === null ? '?' : r.ran_code ? 'yes' : 'no'} | ${r.status} | ${r.found} | ${r.right} | ${r.false_alarms} | ${r.totals_right} of ${r.lines} |`);
writeFileSync(join(batchDir, 'SUMMARY.md'), `${md.join('\n')}\n`);
console.log(md.slice(0, 8 + cols.length).join('\n'));
