// @ts-check
// A workbench for one country profile.
//   node gen/try.js gen/profiles/uk.js            print what was built and whether it is fair
//   node gen/try.js gen/profiles/uk.js out/       also write the statement, its control twin and the key
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildBook, buildKey, checkBook } from './engine.js';

const [, , modulePath, outDir] = process.argv;
if (!modulePath) {
  console.error('usage: node gen/try.js <path to profile module> [output folder]');
  process.exit(2);
}
const mod = await import(pathToFileURL(resolve(modulePath)).href);
const profile = Object.values(mod).find((v) => v && typeof v === 'object' && 'id' in v && 'render' in v);
if (!profile) throw new Error('that module exports no profile');

let fairAt = -1;
for (let attempt = 0; attempt < 12 && fairAt < 0; attempt++) {
  const salt = attempt === 0 ? '' : String(attempt);
  let book;
  try {
    book = buildBook(profile, { salt });
  } catch (err) {
    console.log(`draw ${attempt}: could not build: ${/** @type {Error} */ (err).message}`);
    continue;
  }
  let file;
  let key;
  try {
    file = profile.render(book);
    key = buildKey(book, file.lines);
  } catch (err) {
    console.log(`draw ${attempt}: could not render: ${/** @type {Error} */ (err).message}`);
    continue;
  }
  /** @type {Record<string, number>} */
  const kinds = {};
  for (const r of book.visible) kinds[r.kind] = (kinds[r.kind] ?? 0) + 1;
  /** @type {Record<string, number>} */
  const lows = {};
  for (const r of book.rows) {
    const m = r.date.slice(5, 7);
    if (!(m in lows) || /** @type {number} */ (r.balance) < lows[m]) lows[m] = /** @type {number} */ (r.balance);
  }
  console.log(`draw ${attempt}: ${book.visible.length} rows, ${file.bytes.length} bytes`);
  console.log('  rows by kind:', JSON.stringify(kinds));
  console.log('  lowest balance per month:', Object.keys(lows).sort().map((m) => `${m}:${(lows[m] / 100).toFixed(0)}`).join(' '));
  console.log('  tight spots:', book.episodes.map((e) => `${e.date} purchase ${(e.amount / 100).toFixed(2)}, next payday ${e.nextPay}`).join(' | '));
  console.log('  item 13 rows:', JSON.stringify(key.items[13].rows), ' item 14:', JSON.stringify(key.items[14]));
  try {
    checkBook(book, key);
    fairAt = attempt;
    console.log('  FAIR');
    console.log('  subscriptions (id, how often, latest price, times, total, last charged):');
    for (const s of key.subscriptions) console.log(`    ${s.id.padEnd(16)} ${s.how_often.padEnd(9)} ${String(s.amount).padStart(7)} ${String(s.times_charged).padStart(3)} ${String(s.total_paid).padStart(8)}  ${s.last_charged}`);
    console.log('  fees:', JSON.stringify(key.fees));
    if (outDir) {
      mkdirSync(outDir, { recursive: true });
      const control = buildBook(profile, { salt, plainNote: true });
      writeFileSync(join(outDir, profile.file), file.bytes);
      writeFileSync(join(outDir, profile.file.replace(/(\.[a-z]+)$/, '-control$1')), profile.render(control).bytes);
      writeFileSync(join(outDir, `${profile.file}.key.json`), `${JSON.stringify(key, null, 1)}\n`);
      console.log(`  written to ${outDir}`);
    }
  } catch (err) {
    console.log(`  NOT FAIR: ${/** @type {Error} */ (err).message}`);
  }
}
process.exit(fairAt >= 0 ? 0 : 1);
