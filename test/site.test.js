// @ts-check
// The scorecard page carries its own copy of the scorer. These tests make sure
// that the copy works, says the same as score/score.js, and is up to date.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scoreAnswer, formatReport } from '../score/score.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const page = readFileSync(join(ROOT, 'site', 'index.html'), 'utf8');
/** @param {string} id @returns {any} the JSON the page carries */
const data = (id) => JSON.parse(page.split(`id="${id}">`)[1].split('</script>')[0]);

describe('the scorecard page', () => {
  test('site/index.html is what site/build.js makes', () => {
    const dir = mkdtempSync(join(tmpdir(), 'site-'));
    try {
      const out = join(dir, 'index.html');
      execFileSync(process.execPath, [join(ROOT, 'site', 'build.js'), '--out', out]);
      assert.ok(readFileSync(out, 'utf8') === page, 'site/index.html is out of date: run node site/build.js');
    } finally {
      rmSync(dir, { recursive: true });
    }
  });

  test('its own copy of the scorer runs and gives the same result', () => {
    const start = page.indexOf('const parse = (() => {');
    const end = page.indexOf('const KEYS = ');
    assert.ok(start > 0 && end > start);
    const scorer = new Function(`${page.slice(start, end)}\nreturn scorer;`)();
    const keys = data('data-keys');
    const { example, files } = data('data-text');
    for (const { file } of files) {
      const key = JSON.parse(readFileSync(join(ROOT, 'key', `${file}.key.json`), 'utf8'));
      const result = scorer.scoreAnswer(keys[file], example);
      assert.deepEqual(result, scoreAnswer(key, example), file);
      assert.equal(scorer.formatReport(result, keys[file]), formatReport(result, key), file);
    }
  });

  test('the example reply shows the usual mistakes', () => {
    const { example, files } = data('data-text');
    const result = scoreAnswer(data('data-keys')[files[0].file], example);
    assert.ok(result.found < 15 && result.right < result.found, `${result.found} found, ${result.right} right`);
    assert.ok(result.false_alarms.length > 0);
    assert.equal(result.items['15'].verdict, 'missed');
  });
});
