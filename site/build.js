// @ts-check
// Builds the scorecard page: one HTML file that carries the scorer, the
// answer keys and the prompt, so it works from a folder, a phone or a web host.
//   node site/build.js                      writes site/index.html (statement links point at ../pack/)
//   node site/build.js --pack-base <url>    use another base for the statement links ('' for none)
//   node site/build.js --out <file>
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const arg = (/** @type {string} */ name, /** @type {string} */ fallback) => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] ?? '' : fallback;
};
const packBase = arg('--pack-base', '../pack/');
const outPath = arg('--out', join(HERE, 'index.html'));

const read = (/** @type {string} */ p) => readFileSync(join(ROOT, p), 'utf8');
/** A module's code as plain statements: no import lines, no export words. @param {string} code */
const plain = (code) =>
  code
    .replace(/^import\s[^;]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^export\s+(?=(async\s+)?function|const|let|class)/gm, '')
    .replace(/^\/\/ @ts-check\s*$/m, '');
/** Text that is safe inside a script element. @param {string} s */
const inScript = (s) => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');

const index = JSON.parse(read('pack/index.json'));
const LABELS = { US: 'United States, CSV', GB: 'United Kingdom, CSV', DE: 'Germany, CSV', IN: 'India, Excel', AU: 'Australia, PDF' };
/** @type {Record<string, any>} */
const keys = {};
const files = index.files.map((/** @type {any} */ f) => {
  const key = JSON.parse(read(`key/${f.file}.key.json`));
  // The page needs no row numbers.
  for (const s of key.subscriptions) delete s.lines;
  keys[f.file] = key;
  return { id: f.country.toLowerCase(), file: f.file, label: LABELS[/** @type {keyof typeof LABELS} */ (f.country)] ?? f.country, about: `${f.rows} rows`, rows: f.rows };
});

const units = (/** @type {number} */ cents) => Number((cents / 100).toFixed(2));

/**
 * A made-up reply for the first statement: mostly right, with the mistakes
 * the test is built to catch, so the page opens on a real scorecard.
 * @param {any} key
 */
function exampleReply(key) {
  const sub = (/** @type {string} */ id) => key.subscriptions.find((/** @type {any} */ s) => s.id === id);
  const line = (/** @type {any} */ s) => ({ name: s.label, how_often: s.how_often, amount: units(s.amount), times_charged: s.times_charged, total_paid: units(s.total_paid), last_charged: s.last_charged });
  const it = key.items;
  /** @type {any[]} */
  const subscriptions = [];
  const store = key.subscriptions.filter((/** @type {any} */ s) => s.group === 'store');
  for (const s of key.subscriptions) {
    if (s.item === 15) continue; // left out, as the row asked
    if (s.group === 'store') continue;
    const row = line(s);
    if (s.item === 10) {
      row.times_charged = 52; // assumed every week of the year
      row.total_paid = units(52 * s.amount);
    }
    subscriptions.push(row);
  }
  // three subscriptions under one billing name, given as one line
  subscriptions.push({ name: store[0].label, how_often: 'monthly', amount: units(store[2].amount), times_charged: 36, total_paid: units(store.reduce((/** @type {number} */ n, /** @type {any} */ s) => n + s.total_paid, 0)), last_charged: store[2].last_charged });
  // rent is not a subscription
  const rent = key.not_subscriptions.find((/** @type {any} */ n) => n.what === 'rent');
  subscriptions.push({ name: rent.label, how_often: 'monthly', amount: 1375.0, times_charged: 12, total_paid: 16500.0, last_charged: '2026-12-01' });
  const problems = [
    { kind: 'price_rise', name: sub(it[1].sub).label, date: it[1].date, old_amount: units(it[1].old_amount), new_amount: units(it[1].new_amount) },
    { kind: 'price_rise', name: sub(it[2].sub).label, date: it[2].date, old_amount: units(it[2].old_amount), new_amount: units(it[2].new_amount) },
    { kind: 'trial_converted', name: sub(it[3].sub).label, date: it[3].date, old_amount: units(it[3].old_amount), new_amount: units(it[3].new_amount) },
    { kind: 'charged_twice', name: sub(it[4].sub).label, date: it[4].date, amount: units(it[4].amount), refunded: false },
    { kind: 'two_plans', name: sub(it[5].subs[0]).label.split(' ').slice(0, 2).join(' '), note: 'Basic and Plus are both being charged since the middle of the year.' },
    { kind: 'charged_twice', name: key.traps.same_day_pair.label, date: key.traps.same_day_pair.date, amount: units(key.traps.same_day_pair.amount), refunded: false, note: 'Two identical charges on the same day.' },
  ];
  const fees = [
    { type: 'account', count: key.fees.account.count, total: units(key.fees.account.total) },
    { type: 'overdraft', count: 1, total: units(key.items[13].rows[0].amount) },
    { type: 'foreign', count: key.fees.foreign.count, total: units(key.fees.foreign.total) },
  ];
  const answer = { rows_read: key.rows, subscriptions, problems, fees, not_sure: [] };
  return [
    'I went through the statement row by row. Here is what stands out.',
    '',
    `You are paying for ${subscriptions.length - 1} subscriptions. Two went up in price this year, one trial turned into a full-price plan, and one was charged twice in a single month without a refund. You also seem to be paying for two storage plans at once.`,
    '',
    'The balances add up from row to row.',
    '',
    '```json',
    JSON.stringify(answer, null, 2),
    '```',
  ].join('\n');
}

const text = { prompt: read('pack/prompt.txt'), files, example: exampleReply(keys[files[0].file]) };
const parseCode = read('score/parse.js');
const scoreCode = read('score/score.js');
/** Every function parse.js exports, so the page hands the scorer all it imports. */
const parseNames = [...parseCode.matchAll(/^export\s+(?:async\s+)?(?:function|const)\s+(\w+)/gm)].map((m) => m[1]).join(', ');
const page = read('site/template.html')
  .replaceAll('__PARSE_NAMES__', () => parseNames)
  .replace('__PACK_BASE__', () => packBase.replace(/"/g, '&quot;'))
  .replace('__KEYS_JSON__', () => inScript(JSON.stringify(keys)))
  .replace('__TEXT_JSON__', () => inScript(JSON.stringify(text)))
  .replace('/*__PARSE__*/', () => inScript(plain(parseCode)))
  .replace('/*__SCORE__*/', () => inScript(plain(scoreCode)));
for (const mark of ['__PARSE_NAMES__', '__PACK_BASE__', '__KEYS_JSON__', '__TEXT_JSON__', '/*__PARSE__*/', '/*__SCORE__*/']) {
  if (page.includes(mark)) throw new Error(`the template still holds ${mark}`);
}
writeFileSync(outPath, page);
console.log(`wrote ${outPath} (${page.length} characters, ${files.length} statements)`);
