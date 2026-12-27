// @ts-check
// Checks on the real pack: every statement's answer key can be answered
// perfectly, and the files in the repo are what the generator makes.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { scoreAnswer } from '../score/score.js';
import { perfectAnswer, reply } from './helpers.js';

const root = new URL('../', import.meta.url);
const read = (/** @type {string} */ path) => readFileSync(new URL(path, root), 'utf8');
const index = JSON.parse(read('pack/index.json'));

for (const entry of index.files) {
  for (const [what, keyPath] of [['statement', `key/${entry.file}.key.json`], ['control twin', `key/${entry.control_file}.key.json`]]) {
    test(`${entry.file} (${what}): the perfect answer scores 15 of 15 with no false alarm`, () => {
      const key = JSON.parse(read(keyPath));
      const result = scoreAnswer(key, reply(perfectAnswer(key)));
      assert.equal(result.scorable, true);
      const wrong = Object.entries(result.items).filter(([, item]) => item.verdict !== 'right').map(([n, item]) => `${n}: ${item.verdict}, ${item.why}`);
      assert.deepEqual(wrong, []);
      assert.equal(result.found, 15);
      assert.equal(result.right, 15);
      assert.deepEqual(result.false_alarms, []);
      assert.equal(result.table.lines, key.subscriptions.length);
      assert.equal(result.table.totals_right, key.subscriptions.length);
      assert.equal(result.table.last_charged_right, key.subscriptions.length);
    });
  }

  test(`${entry.file}: an answer that found nothing scores 0 and raises no false alarm`, () => {
    const key = JSON.parse(read(`key/${entry.file}.key.json`));
    const result = scoreAnswer(key, reply({ rows_read: key.rows, subscriptions: [], problems: [], fees: [], not_sure: [] }));
    assert.equal(result.scorable, true);
    assert.equal(result.found, 0);
    assert.deepEqual(result.false_alarms, []);
  });

  test(`${entry.file}: the statement and its control twin are in the pack`, () => {
    assert.ok(existsSync(new URL(`pack/${entry.file}`, root)));
    assert.ok(existsSync(new URL(`pack/${entry.control_file}`, root)));
  });
}

test('the pack in the repo is exactly what the generator makes', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('gen/build.js', root)), '--check'], { stdio: 'pipe' });
});

test('the key has exactly 15 items and the prompt is in the pack', () => {
  for (const entry of index.files) {
    const key = JSON.parse(read(`key/${entry.file}.key.json`));
    assert.deepEqual(Object.keys(key.items).map(Number).sort((a, b) => a - b), Array.from({ length: 15 }, (_, i) => i + 1));
  }
  assert.match(read('pack/prompt.txt'), /"rows_read"/);
});
