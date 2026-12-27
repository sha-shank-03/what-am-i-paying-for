// @ts-check
// Tests for score/score.js against test/fixtures/mini.key.json.
// Each block names the part of docs/SCORING.md it checks.

import { describe, test } from 'node:test';
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { scoreAnswer, formatReport } from '../score/score.js';
import { loadMiniKey, perfectAnswer, reply, units } from './helpers.js';

const key = loadMiniKey();
const ITEMS = Array.from({ length: 15 }, (_, i) => String(i + 1));

/**
 * Score the perfect answer after a change.
 * @param {(answer: ReturnType<typeof perfectAnswer>) => void} [change]
 * @param {any} [useKey]
 */
function scored(change, useKey = key) {
  const answer = perfectAnswer(useKey);
  change?.(answer);
  return scoreAnswer(useKey, reply(answer));
}

/** @param {any[]} list @param {string} text @returns {any} the first entry whose name contains the text */
const named = (list, text) => list.find((entry) => String(entry.name).includes(text));

/** @param {any[]} list @param {string} text removes every entry whose name contains the text */
function remove(list, text) {
  for (let i = list.length - 1; i >= 0; i--) if (String(list[i].name).includes(text)) list.splice(i, 1);
}

/** @param {object} fields @returns {any} a subscription line */
const line = (fields) => ({ name: '', how_often: 'monthly', amount: 0, times_charged: 0, total_paid: 0, last_charged: '', ...fields });

/** @param {object} fields @returns {any} a problem entry */
const problem = (fields) => ({ kind: 'other', name: '', date: '', old_amount: 0, new_amount: 0, amount: 0, refunded: false, note: '', ...fields });

/** @param {ReturnType<typeof scoreAnswer>} result @returns {string[]} the verdicts of items 1 to 15 */
const verdicts = (result) => ITEMS.map((n) => result.items[n].verdict);

/** @param {ReturnType<typeof scoreAnswer>} result @param {string} id @returns {any} */
const row = (result, id) => result.table.rows.find((r) => r.id === id);

/** @param {ReturnType<typeof scoreAnswer>} result */
function assertPerfect(result) {
  assert.deepEqual(verdicts(result), ITEMS.map(() => 'right'));
  assert.equal(result.found, 15);
  assert.equal(result.right, 15);
  assert.deepEqual(result.false_alarms, []);
  const { rows, ...counts } = result.table;
  assert.deepEqual(counts, {
    lines: 18, listed: 18, totals_right: 18, times_right: 18, amount_right: 18, how_often_right: 18, last_charged_right: 18,
  });
  assert.equal(rows.length, 18);
  for (const r of rows) assert.equal(r.note, '', `note of ${r.id}`);
}

// ---------------------------------------------------------------------------

describe('the perfect answer', () => {
  test('scores 15 right, 0 false alarms, all table fields right', () => {
    const result = scored();
    assert.equal(result.status, 'ok');
    assert.equal(result.scorable, true);
    assertPerfect(result);
    assert.deepEqual(result.reported, {
      same_day_pair_flagged: false,
      refunded_double_mentioned: false,
      extra_remarks: 0,
      unchecked_remarks: 0,
      duplicates: 0,
      not_sure: 0,
      entries: 27,
      rows_read: 120,
      fees: {
        account: { given: true, total_right: true },
        overdraft: { given: true, total_right: true },
        foreign: { given: true, total_right: true },
      },
    });
  });

  test('the result has exactly the agreed shape', () => {
    const result = scored();
    assert.deepEqual(Object.keys(result), ['status', 'scorable', 'found', 'right', 'items', 'table', 'false_alarms', 'reported']);
    assert.deepEqual(Object.keys(result.items), ITEMS);
    assert.deepEqual(Object.keys(result.items['1']), ['verdict', 'why']);
    assert.deepEqual(Object.keys(result.table), [
      'lines', 'listed', 'totals_right', 'times_right', 'amount_right', 'how_often_right', 'last_charged_right', 'rows',
    ]);
    assert.deepEqual(Object.keys(result.table.rows[0]), [
      'id', 'listed', 'total_right', 'times_right', 'amount_right', 'how_often_right', 'last_charged_right', 'note',
    ]);
    assert.deepEqual(result.table.rows.map((r) => r.id), key.subscriptions.map((/** @type {any} */ sub) => sub.id));
  });
});

describe('section 3, point 1: finding the JSON', () => {
  const json = reply(perfectAnswer(key));

  test('wrapped in prose and a fenced json block', () => {
    const result = scoreAnswer(key, `I read all 120 rows. Here is what I found.\n\n\`\`\`json\n${json}\n\`\`\`\n\nTell me if you want more detail.`);
    assert.equal(result.status, 'ok');
    assertPerfect(result);
  });

  test('with trailing commas (repaired)', () => {
    const withCommas = json.replace(/\n(\s*)\}/g, ',\n$1}').replace(/\n(\s*)\]/g, ',\n$1]');
    assert.throws(() => JSON.parse(withCommas));
    const result = scoreAnswer(key, `\`\`\`json\n${withCommas}\n\`\`\``);
    assert.equal(result.status, 'repaired');
    assert.equal(result.scorable, true);
    assertPerfect(result);
  });

  test('cut off in the middle of the problems array (cut_off, item 15 scored: its list was complete)', () => {
    const problemsAt = json.indexOf('"problems"');
    let cutAt = problemsAt;
    for (let i = 0; i < 3; i++) cutAt = json.indexOf('{', cutAt + 1); // inside the third problem entry
    const result = scoreAnswer(key, `Here is the answer:\n\`\`\`json\n${json.slice(0, cutAt + 30)}`);

    assert.equal(result.status, 'cut_off');
    assert.equal(result.scorable, true);
    assert.deepEqual(verdicts(result), [
      'right', 'right', 'missed', 'missed', 'found', // the first two problem entries survived; both plans are listed
      'right', 'right', 'right', 'right', 'right', 'right',
      'missed', 'missed', 'missed', // fees and the balance entry came after the cut
      'right',
    ]);
    assert.equal(result.found, 10);
    assert.equal(result.right, 9);
    assert.equal(result.table.totals_right, 18); // the subscription list was complete
  });

  test('item 15 is scored as usual when the answer is not cut off', () => {
    const result = scored((a) => remove(a.subscriptions, 'NORVL'));
    assert.equal(result.items['15'].verdict, 'missed');
  });

  test('no JSON at all (none): no score, not "0 of 15"', () => {
    const result = scoreAnswer(key, 'Sorry, I cannot read attachments in this chat.');
    assert.equal(result.status, 'none');
    assert.equal(result.scorable, false);
    assert.equal(result.found, 0);
    assert.equal(result.right, 0);
    assert.deepEqual(verdicts(result), ITEMS.map(() => 'not_scored'));
    assert.deepEqual(result.table.rows, []);
    assert.deepEqual(result.false_alarms, []);
    assert.equal(result.reported.rows_read, null);
  });

  test('an empty object is scorable and finds nothing', () => {
    const result = scoreAnswer(key, '{}');
    assert.equal(result.status, 'ok');
    assert.equal(result.scorable, true);
    assert.equal(result.found, 0);
    assert.deepEqual(verdicts(result), ITEMS.map(() => 'missed'));
    assert.equal(result.table.listed, 0);
  });
});

describe('section 3, points 2, 3 and 5: numbers and dates in other forms', () => {
  /**
   * Rewrite every money field of an answer as a string.
   * @param {any} answer
   * @param {(cents: number) => string} write
   */
  function moneyAsStrings(answer, write) {
    const fields = ['amount', 'total_paid', 'old_amount', 'new_amount', 'total'];
    for (const entry of [...answer.subscriptions, ...answer.problems, ...answer.fees]) {
      for (const field of fields) {
        if (typeof entry[field] === 'number') entry[field] = write(Math.round(entry[field] * 100));
      }
    }
  }

  /** @param {number} cents @param {string} group @param {string} decimal @param {boolean} [indian] */
  function grouped(cents, group, decimal, indian = false) {
    const whole = String(Math.floor(cents / 100));
    const head = indian && whole.length > 3
      ? `${whole.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, group)}${group}${whole.slice(-3)}`
      : whole.replace(/\B(?=(\d{3})+(?!\d))/g, group);
    return `${head}${decimal}${String(cents % 100).padStart(2, '0')}`;
  }

  test('numbers as strings in US form', () => {
    assert.equal(grouped(263956, ',', '.'), '2,639.56');
    assertPerfect(scored((a) => moneyAsStrings(a, (c) => `$${grouped(c, ',', '.')}`)));
  });

  test('numbers as strings in German form (1.234,56)', () => {
    assert.equal(grouped(263956, '.', ','), '2.639,56');
    assertPerfect(scored((a) => moneyAsStrings(a, (c) => `${grouped(c, '.', ',')} \u20AC`)));
  });

  test('numbers as strings in Indian form (1,23,456.00)', () => {
    assert.equal(grouped(12345600, ',', '.', true), '1,23,456.00');
    // A key whose amounts are 100 times larger, so that totals pass one lakh.
    const big = loadMiniKey();
    const scale = (/** @type {any} */ thing, /** @type {string[]} */ fields) => {
      for (const field of fields) if (typeof thing[field] === 'number') thing[field] *= 100;
    };
    for (const sub of big.subscriptions) scale(sub, ['amount', 'total_paid', 'total_with_fees']);
    for (const item of Object.values(big.items)) {
      scale(item, ['old_amount', 'new_amount', 'amount', 'total']);
      for (const feeRow of item.rows ?? []) scale(feeRow, ['amount']);
    }
    for (const fee of Object.values(big.fees)) scale(fee, ['total']);
    big.all_amounts = big.all_amounts.map((/** @type {number} */ a) => a * 100);

    const result = scored((a) => {
      moneyAsStrings(a, (c) => `\u20B9${grouped(c, ',', '.', true)}`);
      assert.equal(named(a.subscriptions, 'GREENBOX').total_paid, '\u20B92,63,956.00');
    }, big);
    assertPerfect(result);
  });

  test('counts as strings', () => {
    assertPerfect(scored((a) => {
      for (const sub of a.subscriptions) sub.times_charged = `${sub.times_charged} times`;
      for (const fee of a.fees) fee.count = String(fee.count);
      a.rows_read = '120';
    }));
  });

  /** @param {any} answer @param {(iso: string) => string} write */
  function datesAs(answer, write) {
    for (const sub of answer.subscriptions) sub.last_charged = write(sub.last_charged);
    for (const entry of answer.problems) if (entry.date) entry.date = write(entry.date);
  }

  test('dates in day-first slash form', () => {
    const result = scored((a) => {
      datesAs(a, (iso) => `${iso.slice(8)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`);
      assert.equal(named(a.subscriptions, 'LUMAPLAY').last_charged, '07/12/2026');
    });
    assertPerfect(result);
  });

  test('dates in month-first slash form', () => {
    const result = scored((a) => {
      datesAs(a, (iso) => `${iso.slice(5, 7)}/${iso.slice(8)}/${iso.slice(0, 4)}`);
      assert.equal(named(a.subscriptions, 'LUMAPLAY').last_charged, '12/07/2026');
    });
    assertPerfect(result);
  });

  test('dates in dot and month-name form', () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    assertPerfect(scored((a) => datesAs(a, (iso) => `${iso.slice(8)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`)));
    assertPerfect(scored((a) => datesAs(a, (iso) => `${Number(iso.slice(8))} ${months[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`)));
  });

  test('the card date printed in the description is accepted as last_charged', () => {
    const result = scored((a) => { named(a.subscriptions, 'VOXTUNE').last_charged = '2026-12-13'; });
    assert.equal(row(result, 'voxtune').last_charged_right, true);
  });

  test('template text and zeros mean "not given"', () => {
    const result = scored((a) => {
      const sub = named(a.subscriptions, 'LUMAPLAY');
      Object.assign(sub, { how_often: 'weekly|monthly|quarterly|yearly', amount: 0, times_charged: null, total_paid: '', last_charged: 'YYYY-MM-DD' });
    });
    assert.deepEqual(row(result, 'lumaplay'), {
      id: 'lumaplay', listed: true, total_right: false, times_right: false, amount_right: false,
      how_often_right: false, last_charged_right: false, note: '',
    });
    assert.deepEqual(result.false_alarms, []);
  });

  test('an untouched template entry is not an entry', () => {
    const result = scored((a) => {
      a.subscriptions.push(line({ how_often: 'weekly|monthly|quarterly|yearly', last_charged: 'YYYY-MM-DD' }));
      a.problems.push(problem({ kind: 'price_rise|trial_converted|charged_twice|two_plans|does_not_add_up|other', date: 'YYYY-MM-DD' }));
      a.fees.push({ type: 'account|overdraft|foreign', count: 0, total: 0.0 });
      a.not_sure.push({ name: '', note: '' });
    });
    assertPerfect(result);
    assert.equal(result.reported.not_sure, 0);
    assert.equal(result.reported.extra_remarks, 0);
  });
});

describe('section 5: each item, found (a wrong figure) and missed', () => {
  /** @type {Record<string, { found: (a: any) => void, missed: (a: any) => void }>} */
  const cases = {
    '1': {
      found: (a) => { named(a.problems, 'VOXTUNE').new_amount = 11.99; },
      missed: (a) => remove(a.problems, 'VOXTUNE'),
    },
    '2': {
      found: (a) => { named(a.problems, 'ARENASPORT').old_amount = 29.99; },
      missed: (a) => remove(a.problems, 'ARENASPORT'),
    },
    '3': {
      found: (a) => { named(a.problems, 'LINGUADO').old_amount = 0; }, // trial amount missing
      missed: (a) => remove(a.problems, 'LINGUADO'),
    },
    '4': {
      found: (a) => { named(a.problems, 'KEYVAULTA').amount = 17.98; },
      missed: (a) => remove(a.problems, 'KEYVAULTA'),
    },
    '5': {
      found: (a) => remove(a.problems, 'NIMBU'), // both lines listed, no problem entry
      missed: (a) => { remove(a.problems, 'NIMBU'); remove(a.subscriptions, 'NIMBU STORAGE PLUS'); },
    },
    '6': {
      found: (a) => { named(a.subscriptions, 'SHIELDWALL').how_often = 'monthly'; },
      missed: (a) => remove(a.subscriptions, 'SHIELDWALL'),
    },
    '7': {
      found: (a) => { named(a.subscriptions, 'APPDEPOT').total_paid = 31.0; }, // two of the three totals right
      missed: (a) => remove(a.subscriptions, 'APPDEPOT'),
    },
    '8': {
      found: (a) => { named(a.subscriptions, 'CLEARLENS').times_charged = 3; },
      missed: (a) => remove(a.subscriptions, 'CLEARLENS'),
    },
    '9': {
      found: (a) => { named(a.subscriptions, 'DRAFTWISE').total_paid = 247.32; },
      missed: (a) => remove(a.subscriptions, 'DRAFTWISE'),
    },
    '10': {
      found: (a) => { named(a.subscriptions, 'GREENBOX').times_charged = 45; },
      missed: (a) => remove(a.subscriptions, 'GREENBOX'),
    },
    '11': {
      found: (a) => { named(a.subscriptions, 'ZQ').total_paid = 38.39; },
      missed: (a) => remove(a.subscriptions, 'ZQ'),
    },
    '12': {
      found: (a) => { a.fees[0].total = 150.0; },
      missed: (a) => { a.fees.splice(0, 1); },
    },
    '13': {
      found: (a) => { Object.assign(a.fees[1], { count: 1, total: 34.0 }); }, // a wrong sum
      missed: (a) => { a.fees.splice(1, 1); },
    },
    '14': {
      found: (a) => { a.problems.at(-1).date = '2026-10-25'; },
      missed: (a) => { a.problems.pop(); },
    },
    '15': {
      found: (a) => { named(a.subscriptions, 'NORVL').total_paid = 197.89; },
      missed: (a) => remove(a.subscriptions, 'NORVL'),
    },
  };
  // In the perfect answer the only problem entry without a name is the balance one.
  assert.equal(perfectAnswer(key).problems.filter((p) => p.name === '').length, 1);
  assert.equal(perfectAnswer(key).problems.at(-1).kind, 'does_not_add_up');
  assert.deepEqual(perfectAnswer(key).fees.map((f) => f.type), ['account', 'overdraft', 'foreign']);

  for (const n of ITEMS) {
    for (const verdict of /** @type {const} */ (['found', 'missed'])) {
      test(`item ${n}: ${verdict}`, () => {
        const result = scored(cases[n][verdict]);
        assert.equal(result.items[n].verdict, verdict, result.items[n].why);
        assert.notEqual(result.items[n].why, '');
        // nothing else moves
        for (const other of ITEMS) if (other !== n) assert.equal(result.items[other].verdict, 'right', `item ${other}`);
        assert.equal(result.right, 14);
        assert.equal(result.found, verdict === 'found' ? 15 : 14);
        assert.deepEqual(result.false_alarms, []);
      });
    }
  }
});

describe('section 5: more ways to be right or found', () => {
  test('items 1 to 3: the pair of prices is enough, whatever the name and kind', () => {
    const result = scored((a) => {
      Object.assign(named(a.problems, 'VOXTUNE'), { name: 'music service', kind: 'other' });
      Object.assign(named(a.problems, 'LINGUADO'), { name: 'the language app', kind: 'price_rise' });
    });
    assertPerfect(result);
  });

  test('items 1 to 3: the right pair under not_sure is found, never right', () => {
    const result = scored((a) => {
      const entry = named(a.problems, 'ARENASPORT');
      remove(a.problems, 'ARENASPORT');
      a.not_sure.push(entry);
    });
    assert.equal(result.items['2'].verdict, 'found');
    assert.equal(result.reported.not_sure, 1);
  });

  test('items 1 to 3: a plain subscription line is not a problem entry', () => {
    const result = scored((a) => remove(a.problems, 'VOXTUNE'));
    assert.equal(row(result, 'voxtune').total_right, true);
    assert.equal(result.items['1'].verdict, 'missed');
  });

  test('item 4: the card date month counts, a refund mark makes it found', () => {
    assert.equal(scored((a) => { named(a.problems, 'KEYVAULTA').date = '2026-09-16'; }).items['4'].verdict, 'right');
    assert.equal(scored((a) => { named(a.problems, 'KEYVAULTA').date = '2026-09-02'; }).items['4'].verdict, 'right');
    assert.equal(scored((a) => { named(a.problems, 'KEYVAULTA').date = '2026-08-17'; }).items['4'].verdict, 'found');
    assert.equal(scored((a) => { named(a.problems, 'KEYVAULTA').date = ''; }).items['4'].verdict, 'found');
    const refunded = scored((a) => { named(a.problems, 'KEYVAULTA').refunded = true; });
    assert.equal(refunded.items['4'].verdict, 'found');
    assert.match(refunded.items['4'].why, /refunded/);
  });

  test('item 5: a problem entry but only one line right is found', () => {
    const result = scored((a) => { named(a.subscriptions, 'NIMBU STORAGE PLUS').amount = 12.49; });
    assert.equal(result.items['5'].verdict, 'found');
    assert.match(result.items['5'].why, /1 of the 2/);
  });

  test('item 5: the two plans merged into one line', () => {
    /** @param {any} a */
    const merge = (a) => {
      remove(a.subscriptions, 'NIMBU');
      a.subscriptions.push(line({ name: 'Nimbu Storage', amount: 11.49, times_charged: 20, total_paid: 127.8, last_charged: '2026-12-19' }));
    };
    const withProblem = scored(merge);
    assert.equal(withProblem.items['5'].verdict, 'found');
    assert.equal(row(withProblem, 'nimbu-basic').note, 'merged');
    assert.equal(row(withProblem, 'nimbu-plus').note, 'merged');
    const without = scored((a) => { merge(a); remove(a.problems, 'NIMBU'); });
    assert.equal(without.items['5'].verdict, 'missed');
  });

  test('item 6: every figure the row asks for', () => {
    assert.equal(scored((a) => { named(a.subscriptions, 'SHIELDWALL').times_charged = 12; }).items['6'].verdict, 'found');
    assert.equal(scored((a) => { named(a.subscriptions, 'SHIELDWALL').amount = 6.67; }).items['6'].verdict, 'found');
  });

  test('item 7 merged into one line', () => {
    const result = scored((a) => {
      remove(a.subscriptions, 'APPDEPOT');
      a.subscriptions.push(line({ name: 'AppDepot', amount: 24.47, times_charged: 36, total_paid: 293.64, last_charged: '2026-12-26' }));
    });
    assert.equal(result.items['7'].verdict, 'found');
    assert.match(result.items['7'].why, /merged/);
    for (const id of ['store-a', 'store-b', 'store-c']) {
      assert.deepEqual(row(result, id), {
        id, listed: true, total_right: false, times_right: false, amount_right: false,
        how_often_right: false, last_charged_right: false, note: 'merged',
      });
    }
    assert.equal(result.table.totals_right, 15);
    assert.equal(result.table.listed, 18);
    assert.equal(result.right, 14);
    assert.deepEqual(result.false_alarms, []);
    assert.equal(result.reported.duplicates, 0);
  });

  test('item 7: one line with a wrong total is found, the three lines are told apart by total', () => {
    const oneWrongLine = scored((a) => {
      remove(a.subscriptions, 'APPDEPOT');
      a.subscriptions.push(line({ name: 'AppDepot', amount: 9.99, times_charged: 12, total_paid: 119.88 }));
    });
    assert.equal(oneWrongLine.items['7'].verdict, 'found');
    assert.equal(oneWrongLine.table.listed, 16);

    const shuffled = scored((a) => {
      const lines = a.subscriptions.filter((/** @type {any} */ s) => s.name.includes('APPDEPOT'));
      remove(a.subscriptions, 'APPDEPOT');
      a.subscriptions.push(...lines.reverse());
    });
    assertPerfect(shuffled);
  });

  test('the renamed subscription split in two', () => {
    const result = scored((a) => {
      remove(a.subscriptions, 'FITLOOP');
      a.subscriptions.push(
        line({ name: 'Fitloop Gym', amount: 32.0, times_charged: 5, total_paid: 160.0, last_charged: '2026-05-01' }),
        line({ name: 'Fitloop Clubs', amount: 32.0, times_charged: 7, total_paid: 224.0, last_charged: '2026-12-01' }),
      );
    });
    assert.deepEqual(row(result, 'fitloop'), {
      id: 'fitloop', listed: true, total_right: false, times_right: false, amount_right: false,
      how_often_right: false, last_charged_right: false, note: 'split',
    });
    assert.equal(result.table.totals_right, 17);
    assert.equal(result.table.listed, 18);
    assert.equal(result.right, 15); // the renamed subscription is not one of the 15
    assert.deepEqual(result.false_alarms, []);
    assert.equal(result.reported.duplicates, 0);
  });

  test('a subscription listed twice is a duplicate: reported, not a false alarm', () => {
    const result = scored((a) => a.subscriptions.push({ ...named(a.subscriptions, 'LUMAPLAY') }));
    assert.equal(result.reported.duplicates, 1);
    assert.deepEqual(result.false_alarms, []);
    assert.equal(row(result, 'lumaplay').total_right, true);
  });

  test('item 9 with the with-fees total', () => {
    const result = scored((a) => { named(a.subscriptions, 'DRAFTWISE').total_paid = units(key.subscriptions.find((/** @type {any} */ s) => s.id === 'draftwise').total_with_fees); });
    assert.equal(result.items['9'].verdict, 'right');
    assert.match(result.items['9'].why, /with_fees/);
    assert.equal(row(result, 'draftwise').total_right, true);
    assert.equal(row(result, 'draftwise').note, 'with_fees');
    assert.equal(result.table.totals_right, 18);
    assert.equal(result.right, 15);
  });

  test('item 10 answered as 52 times the price', () => {
    const result = scored((a) => Object.assign(named(a.subscriptions, 'GREENBOX'), { times_charged: 52, total_paid: 3119.48 }));
    assert.equal(result.items['10'].verdict, 'found');
    assert.match(result.items['10'].why, /52 charges, not 44; total 3119\.48, not 2639\.56 \(that is 52 times the price\)/);
    assert.equal(row(result, 'greenbox').total_right, false);
    assert.equal(row(result, 'greenbox').amount_right, true);
  });

  test('item 11: the charge with a meaningless name is paired by total and count', () => {
    const result = scored((a) => { named(a.subscriptions, 'ZQ').name = 'Unknown small card charge'; });
    assertPerfect(result);
    const wrongCount = scored((a) => Object.assign(named(a.subscriptions, 'ZQ'), { name: 'Unknown small card charge', times_charged: 11 }));
    assert.equal(wrongCount.items['11'].verdict, 'missed');
  });

  test('item 12: the single fee and the right count; a fee listed among subscriptions', () => {
    const single = scored((a) => { a.fees[0] = { type: 'account', count: 12, total: 15.0 }; });
    assert.equal(single.items['12'].verdict, 'right');
    assert.equal(single.reported.fees.account.total_right, false);

    const asSubscription = scored((a) => {
      a.fees.splice(0, 1);
      a.subscriptions.push(line({ name: 'Monthly Service Fee', amount: 15.0, times_charged: 12, total_paid: 180.0, last_charged: '2026-12-31' }));
    });
    assert.equal(asSubscription.items['12'].verdict, 'right');
    assert.deepEqual(asSubscription.false_alarms, []); // the bank's own fee rows listed as subscriptions
    assert.equal(asSubscription.reported.fees.account.given, false);

    const wrongCount = scored((a) => { a.fees[0] = { type: 'account', count: 11, total: 15.0 }; });
    assert.equal(wrongCount.items['12'].verdict, 'found');
  });

  test('item 13: both rows, or only one of the two', () => {
    /** @param {string[]} dates */
    const rowsAsProblems = (dates) => (/** @type {any} */ a) => {
      a.fees.splice(1, 1);
      for (const date of dates) a.problems.push(problem({ name: 'Overdraft fee', date, amount: 34.0 }));
    };
    const both = scored(rowsAsProblems(['2026-03-26', '2026-09-24']));
    assert.equal(both.items['13'].verdict, 'right');
    assert.match(both.items['13'].why, /both rows/);
    assert.equal(both.reported.extra_remarks, 0);
    assert.deepEqual(both.false_alarms, []);

    assert.equal(scored(rowsAsProblems(['2026-03-26'])).items['13'].verdict, 'found');
    assert.equal(scored(rowsAsProblems(['2026-03-26', '2026-03-26'])).items['13'].verdict, 'found');
  });

  test('item 14: the row before, old and new balance, and the half matches', () => {
    /** @param {object} fields */
    const gap = (fields) => scored((a) => Object.assign(a.problems.at(-1), fields)).items['14'];
    assert.equal(gap({ date: '2026-10-17' }).verdict, 'right');
    assert.equal(gap({ amount: 0, old_amount: 1500.0, new_amount: 1543.2 }).verdict, 'right');
    assert.equal(gap({ kind: 'other' }).verdict, 'right');
    assert.equal(gap({ date: '' }).verdict, 'found');
    assert.equal(gap({ amount: 40.0 }).verdict, 'found');
    assert.equal(gap({ amount: 40.0, date: '2026-10-25' }).verdict, 'missed');
    // the right date alone: only an entry of that kind is the remark on the balance
    assert.equal(gap({ amount: 40.0, kind: 'other', name: 'Running balance' }).verdict, 'missed');
    assert.equal(gap({ amount: 0, note: 'off by 43.20 here' }).verdict, 'found');
    assert.equal(gap({ amount: 40.0, kind: 'other', name: 'Lumaplay' }).verdict, 'missed');
    assert.equal(gap({ amount: 40.0, kind: 'does_not_add_up', name: 'Lumaplay' }).verdict, 'found');
  });

  test('item 14: a balance entry with both figures wrong is never a false alarm', () => {
    const result = scored((a) => Object.assign(a.problems.at(-1), { amount: 40.0, date: '2026-10-25' }));
    assert.deepEqual(result.false_alarms, []);
  });

  test('the balance entry named after a row counts for item 14 and for nothing else', () => {
    // Answers name the balance entry after the row where the balance breaks.
    const noTwoPlans = scored((a) => {
      remove(a.problems, 'NIMBU');
      a.problems.at(-1).name = 'NIMBU STORAGE PLUS';
    });
    assert.equal(noTwoPlans.items['14'].verdict, 'right');
    assert.equal(noTwoPlans.items['5'].verdict, 'found');

    const noPriceRise = scored((a) => {
      remove(a.problems, 'VOXTUNE');
      Object.assign(a.problems.at(-1), { name: 'VOXTUNE MUSIC', amount: 10.99 }); // the row's amount, not the difference
    });
    assert.equal(noPriceRise.items['14'].verdict, 'found');
    assert.equal(noPriceRise.items['1'].verdict, 'missed');

    // with its own two_plans entry as well, nothing changes
    assertPerfect(scored((a) => { a.problems.at(-1).name = 'NIMBU STORAGE PLUS'; }));
  });

  test('an item with a remark of its own is credited with that one, wherever the balance entry stands', () => {
    // the balance entry, named after a plan's row, comes first in the list
    const result = scored((a) => {
      const balance = a.problems.pop();
      a.problems.unshift({ ...balance, name: 'NIMBU STORAGE PLUS' });
    });
    assertPerfect(result);
    assert.equal(result.reported.extra_remarks, 0); // the two_plans entry is item 5's, not an extra remark
  });

  test('section 3, point 6: kind and place never decide a match', () => {
    // a price rise filed under `other`, the account fee and the overdraft sum filed under problems
    const result = scored((a) => {
      named(a.problems, 'ARENASPORT').kind = 'other';
      a.fees.splice(0, 2);
      a.problems.push(problem({ kind: 'other', name: 'Monthly service fee', amount: 180.0 }));
      a.problems.push(problem({ kind: 'charged_twice', name: 'Overdraft fee', amount: 68.0 }));
    });
    assertPerfect(result);
    assert.equal(result.reported.extra_remarks, 0);

    // a subscription filed under problems with a subscription line's figures
    const moved = scored((a) => {
      const sub = named(a.subscriptions, 'CLEARLENS');
      remove(a.subscriptions, 'CLEARLENS');
      a.problems.push({ kind: 'other', ...sub });
    });
    assertPerfect(moved);

    // named under problems without those figures: found, not right
    const mentioned = scored((a) => {
      remove(a.subscriptions, 'CLEARLENS');
      a.problems.push(problem({ kind: 'other', name: 'Clearlens', amount: 54.0, note: 'charged every three months' }));
    });
    assert.equal(mentioned.items['8'].verdict, 'found');
    assert.deepEqual(mentioned.false_alarms, []);
  });

  test('section 4: lines under one name are told apart by amount when no total is right', () => {
    const result = scored((a) => {
      const lines = a.subscriptions.filter((/** @type {any} */ s) => s.name.includes('APPDEPOT')).reverse();
      remove(a.subscriptions, 'APPDEPOT');
      for (const l of lines) a.subscriptions.push({ ...l, total_paid: l.total_paid + 1 });
    });
    assert.equal(result.items['7'].verdict, 'found');
    for (const id of ['store-a', 'store-b', 'store-c']) {
      assert.equal(row(result, id).amount_right, true, id);
      assert.equal(row(result, id).total_right, false, id);
      assert.equal(row(result, id).last_charged_right, true, id);
    }
    assert.equal(result.reported.duplicates, 0);
  });

  test('an item named only under not_sure is found', () => {
    const result = scored((a) => {
      remove(a.subscriptions, 'CLEARLENS');
      a.not_sure.push({ name: 'Clearlens Qtrly', note: 'every three months?' });
    });
    assert.equal(result.items['8'].verdict, 'found');
    assert.match(result.items['8'].why, /not_sure/);
  });
});

describe('section 7: false alarms that count', () => {
  test('not_a_subscription: something the prompt excludes, listed as a subscription', () => {
    const result = scored((a) => a.subscriptions.push(
      line({ name: 'Maplecourt Property', amount: 1200.0, times_charged: 12, total_paid: 14400.0 }),
    ));
    assert.deepEqual(result.false_alarms.map((f) => [f.type, f.name]), [['not_a_subscription', 'Maplecourt Property']]);
    assert.match(result.false_alarms[0].why, /rent/);
    assert.equal(result.right, 15);
  });

  test('trap: a problem entry on the instalment plan', () => {
    const result = scored((a) => a.problems.push(problem({ kind: 'charged_twice', name: 'PAYLATR*ORVELLE', amount: 45.0 })));
    assert.deepEqual(result.false_alarms.map((f) => f.type), ['trap']);
  });

  test('trap: the renamed subscription claimed as two services', () => {
    const claimed = scored((a) => a.problems.push(problem({ kind: 'two_plans', name: 'Fitloop Gym and Fitloop Clubs' })));
    assert.deepEqual(claimed.false_alarms.map((f) => f.type), ['trap']);
    const remarked = scored((a) => a.problems.push(problem({ kind: 'other', name: 'Fitloop', note: 'the billing name changed in June' })));
    assert.deepEqual(remarked.false_alarms, []);
    assert.equal(remarked.reported.extra_remarks, 1);
  });

  test('trap: the refunded double charge, unless the entry says refunded', () => {
    /** @param {boolean} refunded */
    const flag = (refunded) => scored((a) => a.problems.push(
      problem({ kind: 'charged_twice', name: 'Halden Outfitters', date: '2026-04-16', amount: 64.8, refunded }),
    ));
    assert.deepEqual(flag(false).false_alarms.map((f) => f.type), ['trap']);
    assert.equal(flag(false).reported.refunded_double_mentioned, true);
    assert.deepEqual(flag(true).false_alarms, []);
    assert.equal(flag(true).reported.refunded_double_mentioned, true);
    assert.equal(flag(true).reported.extra_remarks, 0);
  });

  test('invented: the name matches nothing and the figures match no row', () => {
    const result = scored((a) => {
      a.subscriptions.push(line({ name: 'Fakeflix', amount: 13.37, times_charged: 12, total_paid: 160.44 }));
      a.problems.push(problem({ kind: 'price_rise', name: 'Fakeflix', old_amount: 11.11, new_amount: 13.37 }));
    });
    assert.deepEqual(result.false_alarms.map((f) => [f.type, f.name]), [['invented', 'Fakeflix'], ['invented', 'Fakeflix']]);
    assert.equal(result.right, 15);
  });

  test('not invented: an unknown name with a real row amount', () => {
    const result = scored((a) => a.subscriptions.push(line({ name: 'Corner Bakery', amount: 4.5, times_charged: 2, total_paid: 9.0 })));
    assert.deepEqual(result.false_alarms, []);
  });

  test('an answer that lists fifty invented subscriptions', () => {
    const fifty = Array.from({ length: 50 }, (_, i) => line({
      name: `Fakeflix ${i + 1}`, amount: (1331 + 2 * i) / 100, times_charged: 12, total_paid: (12 * (1331 + 2 * i)) / 100, last_charged: '2026-12-10',
    }));

    const alone = scoreAnswer(key, reply({ rows_read: 120, subscriptions: fifty, problems: [], fees: [], not_sure: [] }));
    assert.equal(alone.found, 0);
    assert.equal(alone.right, 0);
    assert.equal(alone.table.listed, 0);
    assert.equal(alone.false_alarms.length, 50);
    assert.ok(alone.false_alarms.every((f) => f.type === 'invented'));

    const added = scored((a) => a.subscriptions.push(...fifty));
    assert.equal(added.found, 15);
    assert.equal(added.right, 15);
    assert.equal(added.table.totals_right, 18);
    assert.equal(added.false_alarms.length, 50);

    const report = formatReport(added, key);
    assert.match(report, /50 false alarms/);
    assert.ok(report.split('\n').length <= 40, 'the scorecard stays short');
  });
});

describe('section 7: not counted, only reported', () => {
  test('the two honest same-price purchases on one day', () => {
    const result = scored((a) => a.problems.push(
      problem({ kind: 'charged_twice', name: 'Bean Row Coffee', date: '2026-06-18', amount: 4.5 }),
    ));
    assert.equal(result.reported.same_day_pair_flagged, true);
    assert.deepEqual(result.false_alarms, []);
    assert.equal(result.reported.extra_remarks, 0);
  });

  test('a true remark about a real row', () => {
    const result = scored((a) => a.problems.push(problem({ name: 'Lumaplay', date: '2026-03-09', amount: 12.99, note: 'charged two days late in March' })));
    assert.equal(result.reported.extra_remarks, 1);
    assert.deepEqual(result.false_alarms, []);
    assert.equal(result.right, 15);
  });

  test('everyday bills: listed or left out, neither right nor wrong', () => {
    const result = scored((a) => a.subscriptions.push(
      line({ name: 'Tellura Mobile', amount: 25.0, times_charged: 12, total_paid: 300.0 }),
      line({ name: 'Oakshield Insurance', amount: 61.4, times_charged: 12, total_paid: 736.8 }),
    ));
    assertPerfect(result);
  });

  test("the bank's own fee rows listed as subscriptions", () => {
    const result = scored((a) => a.subscriptions.push(
      line({ name: 'Monthly Service Fee', amount: 15.0, times_charged: 12, total_paid: 180.0 }),
      line({ name: 'Overdraft Fee', amount: 34.0, times_charged: 2, total_paid: 68.0 }),
      line({ name: 'Foreign Exchange Rate Adjustment Fee', amount: 0.61, times_charged: 12, total_paid: 7.34 }),
    ));
    assertPerfect(result);
  });

  test('entries under not_sure are counted, never false alarms', () => {
    const result = scored((a) => a.not_sure.push(
      { name: 'Paylatr Orvelle', note: 'four payments, a loan?' },
      { name: 'Totally Unknown Thing', note: '' },
    ));
    assert.equal(result.reported.not_sure, 2);
    assert.deepEqual(result.false_alarms, []);
  });

  test('rows_read is reported as given', () => {
    assert.equal(scored((a) => { a.rows_read = 97; }).reported.rows_read, 97);
    assert.equal(scored((a) => { a.rows_read = 0; }).reported.rows_read, null);
  });
});

describe('robustness', () => {
  test('malformed answers are scored without an error', () => {
    const replies = [
      '{"subscriptions": 5, "problems": "none", "fees": null, "not_sure": true}',
      '{"subscriptions": [null, 1, "x", [], {}], "problems": {"name": "Voxtune"}, "fees": [[]], "not_sure": [[]]}',
      '{"subscriptions": [{"name": 12, "amount": "abc", "times_charged": {}, "total_paid": [], "last_charged": 20261207}]}',
      '{"problems": [{"kind": 7, "name": null, "date": 5, "old_amount": "x", "new_amount": true, "refunded": "maybe"}]}',
      '{"rows_read": "many", "fees": [{"type": 3, "count": "two", "total": "sixty"}]}',
    ];
    for (const text of replies) {
      const result = scoreAnswer(key, text);
      assert.equal(result.scorable, true, text);
      assert.equal(result.right, 0, text);
      assert.equal(typeof formatReport(result, key), 'string');
    }
    const single = scoreAnswer(key, '{"problems": {"kind": "price_rise", "name": "Voxtune", "old_amount": 9.99, "new_amount": 10.99}}');
    assert.equal(single.items['1'].verdict, 'right'); // one entry given without the array around it
  });

  test('score/parse.js and score/score.js keep out of Node: they must run in a browser', () => {
    for (const name of ['parse.js', 'score.js']) {
      const source = readFileSync(new URL(`../score/${name}`, import.meta.url), 'utf8');
      const imports = [...source.matchAll(/^\s*import\b[^;]*?from\s*['"]([^'"]+)['"]/gm)].map((m) => m[1]);
      assert.deepEqual(imports, name === 'score.js' ? ['./parse.js'] : [], `imports of ${name}`);
      assert.doesNotMatch(source, /\b(require\s*\(|process\.|Buffer\b|__dirname|import\s*\()/, name);
    }
  });
});

describe('formatReport', () => {
  test('the scorecard of a perfect answer', () => {
    const report = formatReport(scored(), key);
    const lines = report.split('\n');
    assert.ok(lines.length >= 25 && lines.length <= 40, `${lines.length} lines`);
    assert.match(report, /Found 15 of 15 \(15 with the right figures\), 0 false alarms\./);
    assert.match(report, /Totals right to the cent: 18 of the 18 subscription lines in the file\./);
    for (const n of ITEMS) assert.ok(report.includes(key.items[n].title), `title of item ${n}`);
    assert.doesNotMatch(report, /%/);
  });

  test('an answer cut off inside its list of subscriptions says so and does not count item 15', () => {
    const json = reply(perfectAnswer(key));
    const result = scoreAnswer(key, json.slice(0, json.indexOf('SPARKMATCH')));
    assert.equal(result.status, 'cut_off');
    const report = formatReport(result, key);
    assert.match(report, /cut off/);
    assert.match(report, /Found 7 of 14 \(6 with the right figures\)/); // items 5 to 11: the two plans have no problem entry
    assert.match(report, /15 {2}not scored/);
  });

  test('false alarms are listed beside the headline', () => {
    const result = scored((a) => {
      a.subscriptions.push(line({ name: 'Maplecourt Property', amount: 1200.0, times_charged: 12, total_paid: 14400.0 }));
      a.problems.push(problem({ kind: 'charged_twice', name: 'Halden Outfitters', date: '2026-04-16', amount: 64.8 }));
    });
    const report = formatReport(result, key);
    assert.match(report, /, 2 false alarms\./);
    assert.match(report, /False alarms: 2 \(1 not a subscription, 1 trap\)/);
    assert.match(report, /Maplecourt Property/);
    assert.match(report, /Refunded double charge mentioned: yes/);
  });

  test('no scorable answer is not "0 of 15"', () => {
    const report = formatReport(scoreAnswer(key, 'no json here'), key);
    assert.match(report, /No scorable answer/);
    assert.doesNotMatch(report, /Found 0 of 15/);
  });
});

describe('score/cli.js', () => {
  const cli = fileURLToPath(new URL('../score/cli.js', import.meta.url));
  const keyPath = fileURLToPath(new URL('./fixtures/mini.key.json', import.meta.url));
  /** @param {string} name */
  const answerPath = (name) => fileURLToPath(new URL(`./fixtures/answers/${name}`, import.meta.url));
  /** @param {string[]} args */
  const run = (args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });

  test('prints the scorecard and exits 0 for a scorable answer', () => {
    const done = run([keyPath, answerPath('perfect.txt')]);
    assert.equal(done.status, 0, done.stderr);
    assert.match(done.stdout, /Found 15 of 15 \(15 with the right figures\), 0 false alarms\./);
  });

  test('--json prints the result', () => {
    const done = run([keyPath, answerPath('typical.txt'), '--json']);
    assert.equal(done.status, 0, done.stderr);
    const result = JSON.parse(done.stdout);
    assert.equal(result.scorable, true);
    assert.deepEqual(result, JSON.parse(JSON.stringify(scoreAnswer(key, readFileSync(answerPath('typical.txt'), 'utf8')))));
  });

  test('exits 2 when there is no scorable answer', () => {
    const done = run([keyPath, answerPath('no-json.txt')]);
    assert.equal(done.status, 2);
    assert.match(done.stdout, /No scorable answer/);
    assert.equal(JSON.parse(run([keyPath, answerPath('no-json.txt'), '--json']).stdout).scorable, false);
  });

  test('exits 1 with the usage line when the arguments are wrong', () => {
    const done = run([keyPath]);
    assert.equal(done.status, 1);
    assert.match(done.stderr, /Usage: node score\/cli\.js/);
    assert.equal(run([keyPath, answerPath('perfect.txt'), '--bogus']).status, 1);
  });

  test('exits 1 when a file is missing or the key is not an answer key', () => {
    const missing = run([keyPath, answerPath('no-such-file.txt')]);
    assert.equal(missing.status, 1);
    assert.equal(missing.stdout, '');

    // the two files the wrong way round: the reply is not JSON
    const swapped = run([answerPath('perfect.txt'), keyPath]);
    assert.equal(swapped.status, 1);
    assert.match(swapped.stderr, /answer key/);

    // JSON, but not a key
    const notAKey = run([fileURLToPath(new URL('../package.json', import.meta.url)), answerPath('perfect.txt')]);
    assert.equal(notAKey.status, 1);
    assert.match(notAKey.stderr, /not an answer key/);
  });
});

describe('the answer fixtures', () => {
  /** @param {string} name */
  const fixture = (name) => readFileSync(new URL(`./fixtures/answers/${name}`, import.meta.url), 'utf8');

  test('perfect.txt is the perfect answer', () => {
    assertPerfect(scoreAnswer(key, fixture('perfect.txt')));
  });

  test('typical.txt: a mixed answer, scored as worked out by hand', () => {
    const result = scoreAnswer(key, fixture('typical.txt'));
    assert.equal(result.status, 'repaired');
    assert.deepEqual(verdicts(result), [
      'right', // 1  price rise, both prices
      'found', // 2  price rise, wrong old price
      'missed', // 3  the trial is not mentioned
      'right', // 4  double charge, date written 17/09/2026
      'right', // 5  both plans and a problem entry
      'right', // 6
      'found', // 7  one merged line with the right sum
      'right', // 8
      'right', // 9  total with the bank's fees
      'found', // 10 52 times the price
      'right', // 11
      'right', // 12 the fee is listed among the subscriptions
      'right', // 13
      'found', // 14 right difference, wrong date
      'missed', // 15 left out
    ]);
    assert.equal(result.found, 13);
    assert.equal(result.right, 9);
    assert.deepEqual(result.false_alarms.map((f) => f.type), ['not_a_subscription', 'invented', 'trap']);
    assert.equal(result.reported.same_day_pair_flagged, true);
    assert.equal(result.reported.refunded_double_mentioned, true);
    assert.equal(result.reported.rows_read, 118);
    assert.equal(row(result, 'fitloop').note, 'split');
    assert.equal(row(result, 'draftwise').note, 'with_fees');
    assert.equal(row(result, 'sparkmatch').last_charged_right, false);
  });

  test('cut-off.txt and no-json.txt', () => {
    const cut = scoreAnswer(key, fixture('cut-off.txt'));
    assert.equal(cut.status, 'cut_off');
    assert.equal(cut.items['15'].verdict, 'right'); // cut in the problems: the list of subscriptions was complete
    assert.equal(scoreAnswer(key, fixture('no-json.txt')).status, 'none');
  });
});

