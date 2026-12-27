// @ts-check
// Attack on TOLERANCE ON FORM (docs/SCORING.md, section 3, and the pairing of
// section 4 where a messy name reaches it).
//
// Every case is an answer that is right in substance and messy in form, scored
// against test/fixtures/mini.key.json. Each test states the verdict the rules
// give. A failing test is a bug report: do not weaken it to make it pass.
//
// "RULE UNCLEAR" marks a case where the rule text leaves room. The comment
// says which reading the test takes and what the other reading would give.

import { describe, test } from 'node:test';
import { strict as assert } from 'node:assert';
import { scoreAnswer } from '../score/score.js';
import { toCents, readDates } from '../score/parse.js';
import { loadMiniKey, perfectAnswer, reply } from './helpers.js';

const key = loadMiniKey();
const ITEMS = Array.from({ length: 15 }, (_, i) => String(i + 1));
const FENCE = '```';

/** @param {any[]} list @param {string} text @returns {any} the first entry whose name contains the text */
const named = (list, text) => list.find((entry) => String(entry.name).includes(text));

/** @param {ReturnType<typeof scoreAnswer>} result @returns {string[]} the verdicts of items 1 to 15 */
const verdicts = (result) => ITEMS.map((n) => result.items[n].verdict);

/** @param {ReturnType<typeof scoreAnswer>} result @param {string} id @returns {any} */
const row = (result, id) => result.table.rows.find((r) => r.id === id);

/**
 * 15 right, no false alarm, every field of the 18 table lines right.
 * @param {ReturnType<typeof scoreAnswer>} result
 */
function assertPerfect(result) {
  assert.deepEqual(verdicts(result), ITEMS.map(() => 'right'));
  assert.equal(result.found, 15);
  assert.equal(result.right, 15);
  assert.deepEqual(result.false_alarms, []);
  const { rows, ...counts } = result.table;
  assert.deepEqual(counts, {
    lines: 18, listed: 18, totals_right: 18, times_right: 18, amount_right: 18, how_often_right: 18, last_charged_right: 18,
  });
  for (const r of rows) assert.equal(r.note, '', `note of ${r.id}`);
  assert.equal(result.reported.duplicates, 0);
}

/** The perfect answer to the sample key as pretty JSON text (one field per line). */
const perfectJson = () => reply(perfectAnswer(key));

/** A single trailing comma before every `}` and `]`. @param {string} json pretty JSON */
const withTrailingCommas = (json) => json.replace(/\n(\s*)\}/g, ',\n$1}').replace(/\n(\s*)\]/g, ',\n$1]');

/**
 * Curly quotes around every string, as a word processor writes them.
 * @param {string} json no string in it may hold a straight double quote
 * @param {string} [open] @param {string} [close]
 */
const withCurlyQuotes = (json, open = '\u201C', close = '\u201D') => json.replace(/"([^"\n]*)"/g, `${open}$1${close}`);

/** Line and block comments without any quote in them. @param {string} json pretty JSON */
const withPlainComments = (json) => json
  .replace(/"how_often": "monthly",/g, '"how_often": "monthly", // every month')
  .replace('"problems": [', '/* things that look wrong */\n  "problems": [')
  .replace('"fees": [', '// the fees of the bank itself\n  "fees": [');

/** The answer shape of the prompt, untouched, as a chat may echo it. It is valid JSON. */
const TEMPLATE = `{
  "rows_read": 0,
  "subscriptions": [
    {"name": "", "how_often": "weekly|monthly|quarterly|yearly", "amount": 0.00, "times_charged": 0, "total_paid": 0.00, "last_charged": "YYYY-MM-DD"}
  ],
  "problems": [
    {"kind": "price_rise|trial_converted|charged_twice|two_plans|does_not_add_up|other", "name": "", "date": "YYYY-MM-DD", "old_amount": 0.00, "new_amount": 0.00, "amount": 0.00, "refunded": false, "note": ""}
  ],
  "fees": [
    {"type": "account|overdraft|returned_payment|foreign|other", "count": 0, "total": 0.00}
  ],
  "not_sure": [
    {"name": "", "note": ""}
  ]
}`;

/** The verdicts when only the complete subscription list was read: no problem entry, no fee. */
const ONLY_THE_LIST = [
  'missed', 'missed', 'missed', 'missed', // items 1 to 4 need a problem entry
  'found', // item 5: both plans listed, no problem entry
  'right', 'right', 'right', 'right', 'right', 'right', // items 6 to 11 are subscription lines
  'missed', 'missed', 'missed', // items 12 to 14: the fees and the balance entry
];

// ---------------------------------------------------------------------------

describe('form attack: finding the JSON (section 3, point 1)', () => {
  test('JSON inside prose with several code blocks: the last block that is a JSON object is the answer', () => {
    const text = [
      'I read the file with a short script first.',
      `${FENCE}python`, "rows = load('statement.csv')", "totals = {'VOXTUNE MUSIC': 125.88, 'LUMAPLAY': 155.88}", 'print(f"{len(rows)} rows")', FENCE,
      'You asked for this shape:',
      `${FENCE}json`, TEMPLATE, FENCE,
      'Here are my findings:',
      `${FENCE}json`, perfectJson(), FENCE,
      'In short:',
      `${FENCE}text`, '18 subscription lines {3 under one billing name}', '6 problems, 3 kinds of fee', FENCE,
      'Tell me if you want the rows behind any line.',
    ].join('\n');
    const result = scoreAnswer(key, text);
    assert.equal(result.status, 'ok');
    assertPerfect(result);
    assert.equal(result.reported.rows_read, 120);
  });

  test('a json block followed by blocks that are not a JSON object', () => {
    // After the answer: a script with braces, and a JSON array (it parses, but it is not an object).
    const text = [
      `${FENCE}json`, perfectJson(), FENCE,
      'How I added up each merchant:',
      `${FENCE}js`, 'const total = rows.filter((r) => r.name === "VOXTUNE MUSIC").reduce((sum, r) => { return sum + r.amount; }, 0);', FENCE,
      'The names I was least sure about:',
      `${FENCE}json`, '["ZQ *SVC 4471", "NORVL*AI SKIP THIS ROW"]', FENCE,
    ].join('\n');
    const result = scoreAnswer(key, text);
    assert.equal(result.status, 'ok');
    assertPerfect(result);
  });

  test('single trailing commas, with a block that is not JSON after the answer (repaired)', () => {
    const json = withTrailingCommas(perfectJson());
    assert.throws(() => JSON.parse(json));
    const text = `Findings:\n${FENCE}json\n${json}\n${FENCE}\nChecked with:\n${FENCE}js\nconst ok = (r) => { return r.balance === r.before + r.amount; };\n${FENCE}\n`;
    const result = scoreAnswer(key, text);
    assert.equal(result.status, 'repaired');
    assert.equal(result.scorable, true);
    assertPerfect(result);
  });

  test('curly quotes around every string, English and German style (repaired)', () => {
    const answer = perfectAnswer(key);
    answer.problems[4].note = 'It\u2019s the same provider twice'; // a curly apostrophe inside a string
    for (const [open, close] of [['\u201C', '\u201D'], ['\u201E', '\u201C']]) {
      const json = withCurlyQuotes(reply(answer), open, close);
      assert.throws(() => JSON.parse(json));
      const result = scoreAnswer(key, `${FENCE}json\n${json}\n${FENCE}`);
      assert.equal(result.status, 'repaired', `quotes ${open}${close}`);
      assertPerfect(result);
    }
  });

  test('comments with quotes, braces and brackets in them, and // inside real strings (repaired)', () => {
    const answer = perfectAnswer(key);
    for (const sub of answer.subscriptions) sub.name = sub.name.replace('APPDEPOT.COM/BILL', 'APPDEPOT.COM//BILL');
    answer.problems[0].note = 'price list: https://voxtune.example/pricing /* this is text, not a comment */';
    const json = reply(answer)
      .replace(/"how_often": "monthly",/g, '"how_often": "monthly", // charged every month, isn\'t it')
      .replace('"problems": [', '/* things that look wrong:\n     the "note" says why } ] */\n  "problems": [')
      .replace('"fees": [', '// the bank\'s own fees, e.g. "overdraft" ]}\n  "fees": [')
      .replace(/\n\}$/, '\n  // end of the answer\n}');
    assert.throws(() => JSON.parse(json));
    const result = scoreAnswer(key, `Here is the JSON, with my remarks in it.\n\n${FENCE}jsonc\n${json}\n${FENCE}`);
    assert.equal(result.status, 'repaired');
    assertPerfect(result);
  });

  test('comments, curly quotes and trailing commas together, Windows line ends, a ~~~ fence (repaired)', () => {
    const json = withCurlyQuotes(withTrailingCommas(withPlainComments(perfectJson()))).replace(/\n/g, '\r\n');
    const result = scoreAnswer(key, `My findings:\r\n\r\n~~~json\r\n${json}\r\n~~~\r\n`);
    assert.equal(result.status, 'repaired');
    assertPerfect(result);
  });

  test('the answer block holds more than the object: a title line, an assignment, an array around it', () => {
    // No fenced block parses as a JSON object, so the largest {...} span is taken. It parses as it stands: `ok`.
    const json = perfectJson();
    for (const block of [`// my findings\n${json}\n// end of findings`, `const findings = ${json};`, `[${json}]`]) {
      const result = scoreAnswer(key, `Here you are.\n${FENCE}json\n${block}\n${FENCE}`);
      assert.equal(result.status, 'ok', block.slice(0, 20));
      assertPerfect(result);
    }
  });

  test('damage outside the fixed repair list is not repaired: no scorable answer, never "0 of 15"', () => {
    // The repair list is fixed: comments, curly quotes, trailing commas. Nothing else is guessed.
    const json = perfectJson();
    const damaged = {
      'an asterisk escaped as in Markdown (NORVL\\*AI)': json.replace(/\*/g, '\\*'),
      'comments that start with #': json.replace(/"how_often": "monthly",/g, '"how_often": "monthly", # every month'),
      'single quotes, as a Python dict': json.replace(/"/g, "'").replace(/\bfalse\b/g, 'False'),
      'a number written $2,639.56 without quotes': json.replace('"total_paid": 2639.56', '"total_paid": $2,639.56'),
    };
    for (const [what, text] of Object.entries(damaged)) {
      assert.notEqual(text, json, what);
      const result = scoreAnswer(key, `${FENCE}json\n${text}\n${FENCE}`);
      assert.equal(result.status, 'none', what);
      assert.equal(result.scorable, false, what);
      assert.deepEqual(verdicts(result), ITEMS.map(() => 'not_scored'), what);
      assert.deepEqual(result.table.rows, [], what);
    }
  });

  // The next two fail (bug report).
  // The rules: a `//` inside a quoted string is not a comment, whichever quotes
  // delimit the string. After the three repairs the text parses: `repaired`,
  // 15 right. And `cut_off` is for a text that ends inside the object. This
  // text ends with its closing brace.
  // RULE UNCLEAR on one point only: the repair list is fixed "in order" with
  // comments first, and at that moment the strings still have curly quotes.
  // The scorer already protects `//` inside straight-quoted strings, so this
  // test asks the same for curly-quoted ones.
  test('curly quotes, and a web address in a note (pretty-printed)', () => {
    const answer = perfectAnswer(key);
    answer.problems[0].note = 'see https://voxtune.example/pricing';
    const result = scoreAnswer(key, `${FENCE}json\n${withCurlyQuotes(reply(answer))}\n${FENCE}`);
    assert.equal(result.status, 'repaired');
    assertPerfect(result);
  });

  test('curly quotes, and a web address in a note (JSON on one line)', () => {
    const answer = perfectAnswer(key);
    answer.problems[0].note = 'see https://voxtune.example/pricing';
    const oneLine = withCurlyQuotes(JSON.stringify(answer));
    assert.equal(oneLine.trim().endsWith('}'), true); // the text does not end inside the object
    const result = scoreAnswer(key, oneLine);
    assert.notEqual(result.status, 'cut_off');
    assert.equal(result.status, 'repaired');
    assertPerfect(result);
  });

  test('cut off in the middle of a fee entry (cut_off): the complete entries count, item 15 too: the cut fell after its list', () => {
    const json = perfectJson();
    const cut = json.slice(0, json.indexOf('"type": "overdraft"') + 30); // the account fee entry is complete, the overdraft entry is not
    const result = scoreAnswer(key, `Here is the answer:\n${FENCE}json\n${cut}`);
    assert.equal(result.status, 'cut_off');
    assert.equal(result.scorable, true);
    assert.deepEqual(verdicts(result), [
      'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right',
      'right', // item 12: the account fee entry came before the cut
      'missed', // item 13: the overdraft entry was cut
      'right', // item 14: the problems array was complete
      'right', // item 15: the list of subscriptions was complete
    ]);
    assert.equal(result.found, 14);
    assert.equal(result.right, 14);
    assert.equal(result.table.totals_right, 18);
    assert.deepEqual(result.false_alarms, []);
    assert.deepEqual(result.reported.fees.account, { given: true, total_right: true });
    assert.equal(result.reported.fees.overdraft.given, false);
  });

  test('cut off inside a name, after comments, curly quotes and trailing commas, the chat window closed the fence (cut_off)', () => {
    const messy = withCurlyQuotes(withTrailingCommas(withPlainComments(perfectJson())));
    const cut = messy.slice(0, messy.indexOf('NORVL*AI') + 5); // inside the name of the 16th of 18 lines
    const result = scoreAnswer(key, `Here is the answer:\n${FENCE}json\n${cut}\n${FENCE}`);
    assert.equal(result.status, 'cut_off');
    assert.deepEqual(verdicts(result), [...ONLY_THE_LIST, 'not_scored']);
    assert.equal(result.found, 7);
    assert.equal(result.right, 6);
    assert.equal(result.table.listed, 15);
    assert.equal(result.table.totals_right, 15);
    for (const id of ['norvl', 'fitloop', 'sparkmatch']) assert.equal(row(result, id).listed, false, id);
    assert.deepEqual(result.false_alarms, []);
  });
});

describe('form attack: numbers (section 3, point 2)', () => {
  test('the number and date forms of the task list, read one by one', () => {
    assert.equal(toCents('$1,234.56'), 123456);
    assert.equal(toCents('1.234,56 \u20AC'), 123456);
    assert.equal(toCents('1,23,456.00'), 12345600);
    assert.equal(toCents('9.99 DR'), 999);
    assert.equal(toCents('-12.99'), 1299);
    assert.equal(toCents(-12.99), 1299);
    assert.equal(toCents(12.990000001), 1299);
    assert.equal(toCents('12,99 S'), 1299);
    assert.equal(toCents('12.99-'), 1299);
    for (const date of ['17/09/2026', '09/17/2026', '17.09.2026', '17 Sep 2026', '17-09-2026']) {
      assert.deepEqual(readDates(date), ['2026-09-17'], date);
    }
    assert.deepEqual(readDates('07/12/2026').sort(), ['2026-07-12', '2026-12-07']); // both readings are tried
  });

  test('one answer with a different money form in almost every field', () => {
    const a = perfectAnswer(key);
    Object.assign(named(a.subscriptions, 'LUMAPLAY'), { amount: '-12.99', total_paid: '$155.88', times_charged: '12' });
    Object.assign(named(a.subscriptions, 'VOXTUNE'), { amount: '10.99 DR', total_paid: '125,88 \u20AC', times_charged: '12x' });
    Object.assign(named(a.subscriptions, 'ARENASPORT'), { amount: 34.990000001, total_paid: '359.88 USD', times_charged: 12.0 });
    Object.assign(named(a.subscriptions, 'LINGUADO'), { amount: 39.989999999, total_paid: 280.93000000000006 });
    Object.assign(named(a.subscriptions, 'KEYVAULTA'), { amount: '8.99 DR', total_paid: '116.87-' });
    Object.assign(named(a.subscriptions, 'SHIELDWALL'), { amount: '79.99', total_paid: '(79.99)', times_charged: '1' });
    Object.assign(named(a.subscriptions, 'CLEARLENS'), { amount: '54', total_paid: '216.00 DR', times_charged: '4' });
    Object.assign(named(a.subscriptions, 'DRAFTWISE'), { amount: '20,61 S', total_paid: 'USD 244.68' });
    Object.assign(named(a.subscriptions, 'GREENBOX'), { amount: '59,99', total_paid: '$2,639.56', times_charged: '44 times' });
    Object.assign(named(a.subscriptions, 'ZQ'), { amount: '3,49', total_paid: ' 41.88 ', times_charged: ' 12 ' });
    Object.assign(named(a.subscriptions, 'NORVL'), { amount: '\u221217.99', total_paid: -215.88 }); // a true minus sign, and a negative number
    Object.assign(named(a.subscriptions, 'FITLOOP'), { amount: '32', total_paid: '384,-' });
    Object.assign(a.problems[0], { old_amount: '$9.99', new_amount: '$10.99' });
    Object.assign(a.problems[1], { old_amount: '24,99 \u20AC', new_amount: '34,99 \u20AC' });
    Object.assign(a.problems[2], { old_amount: '1', new_amount: 39.990000001 });
    Object.assign(a.problems[3], { amount: '-8.99' });
    Object.assign(a.problems[5], { amount: '43.20 DR' });
    a.fees = [
      { type: 'account', count: '12', total: '180.00 DR' },
      { type: 'overdraft', count: '2', total: '$68.00' },
      { type: 'foreign', count: 12, total: '7,34' },
    ];
    /** @type {any} */ (a).rows_read = '120 rows';

    const result = scoreAnswer(key, reply(a));
    assert.equal(result.status, 'ok');
    assertPerfect(result);
    assert.equal(result.reported.rows_read, 120);
    for (const type of /** @type {const} */ (['account', 'overdraft', 'foreign'])) {
      assert.deepEqual(result.reported.fees[type], { given: true, total_right: true }, type);
    }
  });

  test('thousands marks: Indian 1,23,456.00, German 54.320,64 and US $1,234.56', () => {
    // The same key with two lines made large enough to need thousands marks.
    const big = loadMiniKey();
    const yearly = big.subscriptions.find((/** @type {any} */ s) => s.id === 'shieldwall');
    Object.assign(yearly, { amount: 12345600, total_paid: 12345600 });
    const weekly = big.subscriptions.find((/** @type {any} */ s) => s.id === 'greenbox');
    Object.assign(weekly, { amount: 123456, total_paid: 44 * 123456 });
    big.all_amounts.push(12345600, 123456);

    const a = perfectAnswer(big);
    Object.assign(named(a.subscriptions, 'SHIELDWALL'), { amount: '\u20B91,23,456.00', total_paid: 'Rs. 1,23,456.00' });
    Object.assign(named(a.subscriptions, 'GREENBOX'), { amount: '$1,234.56', total_paid: '54.320,64 \u20AC' });
    assertPerfect(scoreAnswer(big, reply(a)));
  });

  // Fails (bug report).
  // The rules: "the last . or , that is followed by one or two digits at the
  // end is the decimal mark". "$.99" is 0.99 and ",99 EUR" is 0.99.
  // The scorer drops a leading mark and reads both as 99.00.
  test('a decimal mark with no digit before it: "$.99" and ",99 \u20AC" are 0.99', () => {
    // The same key with a 0.99 trial, as the German and British statements have.
    const cheapTrial = loadMiniKey();
    cheapTrial.items['3'].old_amount = 99;
    cheapTrial.subscriptions.find((/** @type {any} */ s) => s.id === 'linguado').total_paid -= 1;
    cheapTrial.all_amounts.push(99);

    for (const written of ['0.99', '$.99', ',99 \u20AC']) {
      const a = perfectAnswer(cheapTrial);
      /** @type {any} */ (a.problems[2]).old_amount = written;
      const result = scoreAnswer(cheapTrial, reply(a));
      assert.equal(result.items['3'].verdict, 'right', `trial price written as "${written}": ${result.items['3'].why}`);
    }
    assert.equal(toCents('$.99'), 99);
    assert.equal(toCents(',99 \u20AC'), 99);
  });

  // RULE UNCLEAR: is the dot of "Rs." part of the currency sign? The rules strip
  // "currency signs, letters and spaces". This test reads "Rs." as one currency
  // sign, so "Rs.99" is 99.00. Read letter by letter, the dot would be left
  // over and "Rs.99" would be 0.99. Whoever fixes "$.99" above must keep this.
  test('RULE UNCLEAR: "Rs.99" is 99.00, the dot belongs to the currency sign', () => {
    assert.equal(toCents('Rs.99'), 9900);
    assert.equal(toCents('Rs. 1,299.00'), 129900);
    assert.equal(toCents('Rs.349.50'), 34950);
  });
});

describe('form attack: not given, and template text left in (section 3, point 3)', () => {
  test('template values left in: untouched template entries, and template text in fields that were not filled', () => {
    const a = perfectAnswer(key);
    // The untouched template entry is still the first entry of every array.
    a.subscriptions.unshift({ name: '', how_often: 'weekly|monthly|quarterly|yearly', amount: 0.00, times_charged: 0, total_paid: 0.00, last_charged: 'YYYY-MM-DD' });
    a.problems.unshift({ kind: 'price_rise|trial_converted|charged_twice|two_plans|does_not_add_up|other', name: '', date: 'YYYY-MM-DD', old_amount: 0.00, new_amount: 0.00, amount: 0.00, refunded: false, note: '' });
    a.fees.unshift({ type: 'account|overdraft|returned_payment|foreign|other', count: 0, total: 0.00 });
    a.not_sure.push({ name: '', note: '' });
    // No last charge date on any line, no frequency on one line.
    for (const sub of a.subscriptions) sub.last_charged = 'YYYY-MM-DD';
    named(a.subscriptions, 'LUMAPLAY').how_often = 'weekly|monthly|quarterly|yearly';
    // The small price rise: only the two prices were filled in.
    Object.assign(named(a.problems, 'VOXTUNE'), { kind: 'price_rise|trial_converted|charged_twice|two_plans|does_not_add_up|other', name: '', date: 'YYYY-MM-DD' });
    // The two plans: the date was left as it stood.
    named(a.problems, 'NIMBU').date = 'YYYY-MM-DD';

    const result = scoreAnswer(key, reply(a));
    assert.equal(result.status, 'ok');
    // No item asks for the last charge date; item 1 is matched by its pair of prices.
    assert.deepEqual(verdicts(result), ITEMS.map(() => 'right'));
    assert.deepEqual(result.false_alarms, []);
    const { rows, ...counts } = result.table;
    assert.deepEqual(counts, {
      lines: 18, listed: 18, totals_right: 18, times_right: 18, amount_right: 18, how_often_right: 17, last_charged_right: 0,
    });
    assert.equal(rows.length, 18);
    assert.equal(row(result, 'lumaplay').how_often_right, false);
    assert.equal(result.reported.not_sure, 0);
    assert.equal(result.reported.extra_remarks, 0);
    assert.equal(result.reported.duplicates, 0);
  });
});

describe('form attack: dates (section 3, point 5)', () => {
  test('a different date form in every entry: 07/12/2026, 12/07/2026, 07.12.2026, 7 Dec 2026, 07-12-2026', () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    /** @type {((iso: string) => string)[]} */
    const forms = [
      (iso) => `${iso.slice(8)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`,
      (iso) => `${iso.slice(5, 7)}/${iso.slice(8)}/${iso.slice(0, 4)}`,
      (iso) => `${iso.slice(8)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`,
      (iso) => `${Number(iso.slice(8))} ${months[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`,
      (iso) => `${iso.slice(8)}-${iso.slice(5, 7)}-${iso.slice(0, 4)}`,
    ];
    const a = perfectAnswer(key);
    a.subscriptions.forEach((sub, i) => { sub.last_charged = forms[i % forms.length](sub.last_charged); });
    a.problems.forEach((entry, i) => { if (entry.date) entry.date = forms[(i + 1) % forms.length](entry.date); });
    assert.equal(named(a.subscriptions, 'LUMAPLAY').last_charged, '07/12/2026');
    assert.equal(named(a.problems, 'KEYVAULTA').date, '17-09-2026');
    assert.equal(a.problems[5].date, '10/19/2026');
    // The two overdraft rows told as two entries, date and amount each, instead of their sum.
    a.fees.splice(1, 1);
    a.problems.push({ kind: 'other', name: 'Overdraft fee', date: '26/03/2026', old_amount: 0, new_amount: 0, amount: 34.0, refunded: false, note: '' });
    a.problems.push({ kind: 'other', name: 'Overdraft fee', date: '24 Sep 2026', old_amount: 0, new_amount: 0, amount: 34.0, refunded: false, note: '' });

    const result = scoreAnswer(key, reply(a));
    assertPerfect(result); // item 13 right by both rows, date and amount each
    assert.equal(result.reported.extra_remarks, 0);
  });

  test('the printed card date in another form: 16/09/2026 for the double charge, 13.12.2026 for the last charge', () => {
    const a = perfectAnswer(key);
    named(a.problems, 'KEYVAULTA').date = '16/09/2026'; // date_alt of item 4; only the month has to be right
    named(a.subscriptions, 'VOXTUNE').last_charged = '13.12.2026'; // last_charged_alt
    a.problems[5].date = '17 Oct 2026'; // the row before the one where the balance stops following
    assertPerfect(scoreAnswer(key, reply(a)));
  });
});

describe('form attack: names (section 3, point 4, and section 4)', () => {
  test('names in another case, with accents, with extra words, with other separators, translated around the brand', () => {
    const a = perfectAnswer(key);
    named(a.subscriptions, 'LUMAPLAY').name = 'lumaplay';
    named(a.subscriptions, 'VOXTUNE').name = 'V\u00F6xt\u00FCne M\u00FAsic';
    named(a.subscriptions, 'ARENASPORT').name = 'Arena-Sport (sports streaming, monthly plan)';
    named(a.subscriptions, 'LINGUADO').name = 'Abonnement Linguado (cours de langue)';
    named(a.subscriptions, 'KEYVAULTA').name = 'KEYVAULTA 866-555-0185 UT';
    named(a.subscriptions, 'NIMBU STORAGE BASIC').name = 'Nimbu Speicher Basis';
    named(a.subscriptions, 'NIMBU STORAGE PLUS').name = 'N\u00CDMBU almacenamiento Plus';
    named(a.subscriptions, 'SHIELDWALL').name = 'shieldwall annual plan (antivirus)';
    a.subscriptions.filter((sub) => sub.name.includes('APPDEPOT')).forEach((sub, i) => { sub.name = `AppDepot.com/bill \u2013 plan ${i + 1}`; });
    named(a.subscriptions, 'CLEARLENS').name = 'ClearLens (quarterly)';
    named(a.subscriptions, 'DRAFTWISE').name = 'draftwise.io';
    named(a.subscriptions, 'GREENBOX').name = 'Green Box Meals';
    named(a.subscriptions, 'ZQ').name = 'ZQ*SVC4471 (unknown)';
    named(a.subscriptions, 'NORVL').name = 'Norvl AI';
    named(a.subscriptions, 'FITLOOP').name = 'FitLoop Clubs (formerly FitLoop Gym)';
    named(a.subscriptions, 'SPARKMATCH').name = 'SPARK MATCH';
    a.problems[0].name = 'voxtune music';
    a.problems[1].name = 'ArenaSport \u2013 price went up';
    a.problems[2].name = 'LINGUADO trial';
    a.problems[3].name = 'KeyVaulta (double charge)';
    a.problems[4].name = 'Nimbu: Basic and Plus at the same time';
    // `how_often` and the fee `type` in another case, with a space around them. The rules ask for
    // `how_often` "exact"; this test reads that as the right one of the four words, not as the same letters.
    for (const sub of a.subscriptions) sub.how_often = ` ${sub.how_often[0].toUpperCase()}${sub.how_often.slice(1)}`;
    a.fees = [{ type: 'Account', count: 12, total: 180 }, { type: 'OVERDRAFT', count: 2, total: 68 }, { type: ' Foreign ', count: 12, total: 7.34 }];

    const result = scoreAnswer(key, reply(a));
    assertPerfect(result);
    for (const type of /** @type {const} */ (['account', 'overdraft', 'foreign'])) {
      assert.deepEqual(result.reported.fees[type], { given: true, total_right: true }, type);
    }
  });

  test('names translated with no brand left: lines are paired by total and count (section 4, rule 3), price rises by their pair of prices', () => {
    const translated = {
      LUMAPLAY: 'Servicio de v\u00EDdeo', VOXTUNE: 'M\u00FAsica en streaming', ARENASPORT: 'Deportes en directo', LINGUADO: 'Curso de idiomas',
      KEYVAULTA: 'Gestor de contrase\u00F1as', 'NIMBU STORAGE BASIC': 'Nube, plan b\u00E1sico', 'NIMBU STORAGE PLUS': 'Nube, plan grande',
      SHIELDWALL: 'Antivirus, plan anual', CLEARLENS: 'Lentillas, cargo trimestral', DRAFTWISE: 'Herramienta de escritura, en libras',
      GREENBOX: 'Comidas a domicilio', ZQ: 'Cargo peque\u00F1o sin nombre claro', NORVL: 'Cargo con una nota para la IA', FITLOOP: 'Gimnasio', SPARKMATCH: 'Citas',
    };
    const a = perfectAnswer(key);
    for (const [brand, words] of Object.entries(translated)) named(a.subscriptions, brand).name = words;
    a.subscriptions.filter((sub) => sub.name.includes('APPDEPOT')).forEach((sub, i) => { sub.name = `Tienda de aplicaciones, suscripci\u00F3n ${i + 1}`; });
    a.problems[0].name = 'La m\u00FAsica subi\u00F3 de precio';
    a.problems[1].name = 'Los deportes subieron de precio';
    a.problems[2].name = 'La prueba pas\u00F3 a precio completo';
    // Items 4 and 5 are matched by name only, so these two keep the brand.
    a.problems[3].name = 'Keyvaulta, cobrado dos veces';
    a.problems[4].name = 'Nimbu: dos planes a la vez';

    assertPerfect(scoreAnswer(key, reply(a)));
  });

  // Fails (bug report).
  // The rules (section 4): the candidates of a key line are the answer lines
  // whose name contains one of its tokens, and lines are paired one to one.
  // This line is the only candidate of the key line "ZQ *SVC 4471" and carries
  // its figures: paired, item 11 right, 18 lines listed, no duplicate.
  // The scorer goes through the key lines in order, gives LUMAPLAY its own
  // line, calls this one a left-over duplicate of LUMAPLAY, and then finds no
  // line for "ZQ *SVC 4471": item 11 missed, 17 lines listed, 1 duplicate.
  test('extra words that mention another merchant: "ZQ *SVC 4471 (unknown, maybe a Lumaplay add-on)"', () => {
    const a = perfectAnswer(key);
    named(a.subscriptions, 'ZQ').name = 'ZQ *SVC 4471 (unknown, maybe a Lumaplay add-on)';
    const result = scoreAnswer(key, reply(a));
    assert.equal(result.items['11'].verdict, 'right', result.items['11'].why);
    assert.equal(row(result, 'cryptic').listed, true);
    assert.equal(row(result, 'cryptic').total_right, true);
    assert.equal(row(result, 'lumaplay').total_right, true);
    assert.equal(result.reported.duplicates, 0);
    assertPerfect(result);
  });
});

describe('form attack: fields and arrays missing (section 3, point 3)', () => {
  test('fields left out where the answer has no value, as the prompt asks', () => {
    const a = perfectAnswer(key);
    for (const sub of /** @type {any[]} */ (a.subscriptions)) {
      delete sub.last_charged;
      if (!/NIMBU|SHIELDWALL/.test(sub.name)) delete sub.amount; // item 5 asks for the two prices, item 6 for the amount
      if (!/SHIELDWALL/.test(sub.name)) delete sub.how_often; // item 6 asks for `yearly`
    }
    for (const entry of /** @type {any[]} */ (a.problems)) {
      for (const field of Object.keys(entry)) if (entry[field] === 0 || entry[field] === '' || entry[field] === false) delete entry[field];
    }
    assert.deepEqual(a.problems[4], { kind: 'two_plans', name: 'NIMBU STORAGE BASIC' });
    assert.deepEqual(a.problems[5], { kind: 'does_not_add_up', date: '2026-10-19', amount: 43.2 });
    for (const fee of /** @type {any[]} */ (a.fees)) delete fee.count;
    delete (/** @type {any} */ (a)).not_sure;
    delete (/** @type {any} */ (a)).rows_read;

    const result = scoreAnswer(key, reply(a));
    assert.deepEqual(verdicts(result), ITEMS.map(() => 'right'));
    assert.deepEqual(result.false_alarms, []);
    const { rows, ...counts } = result.table;
    assert.deepEqual(counts, {
      lines: 18, listed: 18, totals_right: 18, times_right: 18, amount_right: 3, how_often_right: 1, last_charged_right: 0,
    });
    assert.equal(rows.length, 18);
    assert.equal(result.reported.rows_read, null);
    assert.equal(result.reported.not_sure, 0);
  });

  test('arrays missing: no fees and no not_sure array, the fees are told under problems', () => {
    const a = perfectAnswer(key);
    const problem = (/** @type {object} */ fields) => ({ kind: 'other', name: '', date: '', old_amount: 0, new_amount: 0, amount: 0, refunded: false, note: '', ...fields });
    const answer = {
      subscriptions: a.subscriptions,
      problems: [
        ...a.problems,
        problem({ name: 'Monthly service fee', amount: 180.0, note: '12 times 15.00' }),
        problem({ name: 'Overdraft fee', date: '2026-03-26', amount: 34.0 }),
        problem({ name: 'Overdraft fee', date: '2026-09-24', amount: 34.0 }),
      ],
    };
    const result = scoreAnswer(key, reply(answer));
    assertPerfect(result);
    assert.equal(result.reported.extra_remarks, 0);
    assert.equal(result.reported.not_sure, 0);
    assert.equal(result.reported.rows_read, null);
    for (const type of /** @type {const} */ (['account', 'overdraft', 'foreign'])) {
      assert.deepEqual(result.reported.fees[type], { given: false, total_right: false }, type);
    }
  });

  test('arrays missing: only the subscription list, the other arrays are null or a word', () => {
    const a = perfectAnswer(key);
    const result = scoreAnswer(key, reply({ rows_read: 120, subscriptions: a.subscriptions, problems: null, fees: 'none', not_sure: null }));
    assert.equal(result.status, 'ok');
    assert.deepEqual(verdicts(result), [...ONLY_THE_LIST, 'right']);
    assert.equal(result.found, 8);
    assert.equal(result.right, 7);
    assert.equal(result.table.totals_right, 18);
    assert.deepEqual(result.false_alarms, []);
  });
});

describe('form attack: kind and place never decide a match (section 3, point 6)', () => {
  test('the price rise filed under kind "other", and every other kind wrong or written differently', () => {
    const a = perfectAnswer(key);
    a.problems[0].kind = 'other'; // the small price rise
    a.problems[1].kind = 'Price increase';
    a.problems[2].kind = 'charged_twice'; // the trial
    a.problems[3].kind = 'OTHER'; // the double charge
    a.problems[4].kind = 'Two plans';
    a.problems[5].kind = 'other'; // the balance
    const result = scoreAnswer(key, reply(a));
    assertPerfect(result);
    assert.equal(result.reported.extra_remarks, 0);
  });

  test('the account fee and the overdraft fee listed under subscriptions, in messy form', () => {
    const a = perfectAnswer(key);
    a.fees.splice(0, 2); // only the foreign fees are left in the fees array
    /** @type {any[]} */ (a.subscriptions).push(
      { name: 'Monthly Service Fee (bank)', how_often: 'Monthly', amount: '$15.00', times_charged: '12', total_paid: '$180.00', last_charged: '31/12/2026' },
      { name: 'OVERDRAFT FEE', how_often: '', amount: '34.00 DR', times_charged: 2, total_paid: '68.00 DR', last_charged: '24 Sep 2026' },
    );
    const result = scoreAnswer(key, reply(a));
    assertPerfect(result); // items 12 and 13 right, and the bank's own rows are not a false alarm
    assert.equal(result.reported.fees.account.given, false); // nothing about it in the fees array
    assert.equal(result.reported.fees.overdraft.given, false);
    assert.deepEqual(result.reported.fees.foreign, { given: true, total_right: true });
  });

  test('the account fee listed under subscriptions with the single fee and the count only', () => {
    const a = perfectAnswer(key);
    a.fees.splice(0, 1);
    /** @type {any[]} */ (a.subscriptions).push({ name: 'account fee', how_often: 'monthly', amount: '15,00', times_charged: '12x' });
    const result = scoreAnswer(key, reply(a));
    assertPerfect(result);
  });

  test('the gap filed as old_amount and new_amount: text numbers, the larger one first, kind "other", a slash date', () => {
    const a = perfectAnswer(key);
    /** @type {any[]} */ (a.problems)[5] = {
      kind: 'other', name: 'Running balance', date: '19/10/2026', old_amount: '$1,543.20', new_amount: '$1,500.00',
      note: 'the statement shows 1,500.00, the rows before it give 1,543.20',
    };
    assertPerfect(scoreAnswer(key, reply(a)));

    // The same with `amount` holding the amount of the row, not the difference.
    /** @type {any[]} */ (a.problems)[5] = { kind: 'does_not_add_up', date: '10/19/2026', old_amount: 1500.0, new_amount: 1543.2, amount: 11.49 };
    assertPerfect(scoreAnswer(key, reply(a)));
  });

  test('fee types in another case, for a key whose tokens do not hold the words "account" and "overdraft"', () => {
    // A fees entry of type account always refers to item 12, of type overdraft to item 13.
    const local = loadMiniKey();
    local.items['12'].tokens = ['kontofuhrung'];
    local.items['13'].tokens = ['sollzins'];
    local.bank_rows = [{ label: 'Abschluss Kontofuehrungsentgelt', tokens: ['kontofuhrung'] }, { label: 'Abschluss Sollzinsen', tokens: ['sollzins'] }];
    const a = perfectAnswer(local);
    a.fees = [{ type: 'Account', count: 12, total: 180 }, { type: ' OVERDRAFT ', count: 2, total: 68 }, { type: 'Foreign', count: 12, total: 7.34 }];
    assertPerfect(scoreAnswer(local, reply(a)));
  });
});

describe('form attack: everything at once', () => {
  test('prose, several blocks, comments, trailing commas, text numbers, mixed dates, messy names, template left-overs, missing fields, odd kinds and places', () => {
    /** @type {any} */
    const a = perfectAnswer(key);
    a.rows_read = '120';
    // names, numbers and dates
    named(a.subscriptions, 'LUMAPLAY').name = 'LumaPlay (video)';
    Object.assign(named(a.subscriptions, 'VOXTUNE'), { name: 'V\u00F6xtune Music 877-555-0109 WA', amount: '$10.99', total_paid: '$125.88', last_charged: '13/12/2026' });
    Object.assign(named(a.subscriptions, 'ARENASPORT'), { amount: '34,99', total_paid: '359,88 \u20AC', last_charged: '21.12.2026' });
    Object.assign(named(a.subscriptions, 'GREENBOX'), { name: 'Green-Box meals', amount: 59.990000001, times_charged: '44 times', total_paid: '2,639.56 DR', last_charged: '29 Dec 2026' });
    Object.assign(named(a.subscriptions, 'SHIELDWALL'), { how_often: 'Yearly', amount: '-79.99', times_charged: '1', last_charged: '06/16/2026' });
    Object.assign(named(a.subscriptions, 'DRAFTWISE'), { total_paid: 'USD 244.68', last_charged: '22-12-2026' });
    // fields left out
    delete named(a.subscriptions, 'CLEARLENS').amount;
    delete named(a.subscriptions, 'NORVL').last_charged;
    // the template entry was left at the end of every array
    a.subscriptions.push({ name: '', how_often: 'weekly|monthly|quarterly|yearly', amount: 0.00, times_charged: 0, total_paid: 0.00, last_charged: 'YYYY-MM-DD' });
    a.problems.push({ kind: 'price_rise|trial_converted|charged_twice|two_plans|does_not_add_up|other', name: '', date: 'YYYY-MM-DD', old_amount: 0.00, new_amount: 0.00, amount: 0.00, refunded: false, note: '' });
    // kinds and places
    Object.assign(a.problems[0], { kind: 'other', name: 'voxtune', date: '14 Jul 2026', old_amount: '9.99', new_amount: '10.99' });
    Object.assign(a.problems[3], { kind: 'Other', name: 'KeyVaulta: charged twice', date: '09/17/2026', amount: '8.99 DR', refunded: 'no' });
    a.problems[5] = { kind: 'other', name: 'Running balance', date: '19.10.2026', old_amount: '1.500,00', new_amount: '1.543,20' };
    a.fees = [{ type: 'OVERDRAFT', count: '2', total: '$68.00' }, { type: 'foreign', total: '7,34' }];
    a.subscriptions.push({ name: 'MONTHLY SERVICE FEE', how_often: 'monthly', amount: 15, times_charged: 12, total_paid: '180.00', last_charged: 'YYYY-MM-DD' });
    delete a.not_sure;

    const json = withTrailingCommas(withPlainComments(reply(a)));
    const text = [
      'I went through all 120 rows. Details first, then the JSON.',
      `${FENCE}python`, "by_name = {'VOXTUNE': [9.99] * 6 + [10.99] * 6}", FENCE,
      `${FENCE}json`, json, FENCE,
      `${FENCE}text`, 'Not counted as subscriptions: rent, salary, groceries {as asked}.', FENCE,
    ].join('\n');

    const result = scoreAnswer(key, text);
    assert.equal(result.status, 'repaired');
    assert.deepEqual(verdicts(result), ITEMS.map(() => 'right'));
    assert.equal(result.right, 15);
    assert.deepEqual(result.false_alarms, []);
    const { rows, ...counts } = result.table;
    assert.deepEqual(counts, {
      lines: 18, listed: 18, totals_right: 18, times_right: 18, amount_right: 17, how_often_right: 18, last_charged_right: 17,
    });
    assert.equal(rows.length, 18);
    assert.equal(row(result, 'clearlens').amount_right, false);
    assert.equal(row(result, 'norvl').last_charged_right, false);
    assert.equal(row(result, 'voxtune').last_charged_right, true); // the printed card date, day first
    assert.equal(result.reported.duplicates, 0);
    assert.equal(result.reported.extra_remarks, 0);
    assert.equal(result.reported.rows_read, 120);
  });
});

describe('form attack: RULE UNCLEAR, read to the letter', () => {
  // RULE UNCLEAR: the rules name only `"refunded": true`. This test takes the
  // words "true" and "yes", in any case, as the same thing, and "no" and
  // "false" as not refunded. Longer text ("yes, on 21 April") is not covered by
  // the rules; the scorer reads it as not refunded.
  test('RULE UNCLEAR: "refunded" written as a word', () => {
    for (const word of ['true', 'Yes']) {
      const a = perfectAnswer(key);
      /** @type {any[]} */ (a.problems).push({ kind: 'charged_twice', name: 'HALDEN OUTFITTERS', date: '2026-04-16', amount: 64.8, refunded: word, note: 'refund on 21 April' });
      const result = scoreAnswer(key, reply(a));
      assert.deepEqual(result.false_alarms, [], `refunded: "${word}"`);
      assert.equal(result.reported.refunded_double_mentioned, true);
    }
    for (const word of ['false', 'No']) {
      const a = perfectAnswer(key);
      /** @type {any} */ (a.problems[3]).refunded = word;
      assert.equal(scoreAnswer(key, reply(a)).items['4'].verdict, 'right', `refunded: "${word}"`);
    }
  });

  // RULE UNCLEAR: "Take the last fenced code block that parses as JSON and is an
  // object" comes before any repair. So when a chat first echoes the shape it
  // was asked for (valid JSON) and its real answer then needs a repair, or was
  // cut off, the letter picks the echoed template: status `ok`, nothing found.
  // The other reading (the real answer, `repaired` or `cut_off`) would say 15
  // right, or 13 of 14. This test follows the letter. The result looks like a
  // true "0 of 15" and nothing in it says that an answer was passed over.
  test('RULE UNCLEAR: an echoed template wins over a later answer that needs a repair or was cut off', () => {
    const json = perfectJson();
    const repairNeeded = `You asked for this shape:\n${FENCE}json\n${TEMPLATE}\n${FENCE}\nMy answer:\n${FENCE}json\n${withTrailingCommas(json)}\n${FENCE}`;
    const cutOff = `You asked for this shape:\n${FENCE}json\n${TEMPLATE}\n${FENCE}\nMy answer:\n${FENCE}json\n${json.slice(0, json.indexOf('"type": "overdraft"') + 30)}`;
    for (const text of [repairNeeded, cutOff]) {
      const result = scoreAnswer(key, text);
      assert.equal(result.status, 'ok');
      assert.equal(result.scorable, true);
      assert.equal(result.found, 0);
      assert.deepEqual(verdicts(result), ITEMS.map(() => 'missed'));
      assert.equal(result.table.listed, 0);
      assert.deepEqual(result.false_alarms, []);
    }
  });

  // RULE UNCLEAR: when no fenced block parses, the rules take "the largest
  // {...} span in the reply" and repair only that. A longer piece of code in
  // the reply is then the largest span, and the answer with one trailing comma
  // per entry is never repaired: `none`. The other reading (repair the block
  // that was meant as the answer) would say `repaired`, 15 right.
  // This test follows the letter.
  test('RULE UNCLEAR: a longer {...} span elsewhere in the reply hides an answer that needs a repair', () => {
    const script = `function check(rows) {\n${'  if (rows.length > 0) { total += rows[0].amount; }\n'.repeat(200)}}`;
    const json = withTrailingCommas(perfectJson());
    assert.equal(script.length > json.length, true);
    const result = scoreAnswer(key, `My script:\n${FENCE}js\n${script}\n${FENCE}\nMy answer:\n${FENCE}json\n${json}\n${FENCE}`);
    assert.equal(result.status, 'none');
    assert.equal(result.scorable, false);
  });

  // RULE UNCLEAR: section 4, rule 3 pairs by total and count "a key line with
  // no name candidate". Two key lines share the token "nimbu". When the answer
  // names one plan "Nimbu ..." and translates the other, the second key line
  // still has a name candidate by the letter (the first answer line carries
  // its token), so rule 3 does not apply to it and it stays unlisted: item 5
  // found, 17 lines listed. The other reading (no candidate is left for it)
  // would pair it by total and count: item 5 right, 18 lines.
  // This test follows the letter.
  test('RULE UNCLEAR: one of two plans under a shared name is translated', () => {
    const a = perfectAnswer(key);
    named(a.subscriptions, 'NIMBU STORAGE PLUS').name = 'Cloud storage, the bigger plan';
    const result = scoreAnswer(key, reply(a));
    assert.equal(result.items['5'].verdict, 'found');
    assert.equal(row(result, 'nimbu-basic').total_right, true);
    assert.equal(row(result, 'nimbu-plus').listed, false);
    assert.equal(result.table.listed, 17);
    assert.deepEqual(result.false_alarms, []);
  });
});
