// @ts-check
// Tests for score/parse.js: docs/SCORING.md section 3, "Reading an answer".

import { describe, test } from 'node:test';
import { strict as assert } from 'node:assert';
import { cutOffInside, extractJson, figuresIn, normName, readDates, toCents, toCount } from '../score/parse.js';

describe('extractJson: finding the JSON (section 3, point 1)', () => {
  test('takes a fenced block inside prose', () => {
    const got = extractJson('Here it is:\n```json\n{"rows_read": 5}\n```\nHope that helps.');
    assert.deepEqual(got, { status: 'ok', data: { rows_read: 5 } });
  });

  test('takes the last fenced block that parses as an object and holds a key of the answer', () => {
    const first = '```json\n{"rows_read": 1}\n```';
    const two = `First:\n${first}\nThen:\n\`\`\`json\n{"rows_read": 2}\n\`\`\``;
    assert.deepEqual(extractJson(two).data, { rows_read: 2 });

    const lastIsNotJson = `${first}\nRun it with:\n\`\`\`\nnode check.js\n\`\`\``;
    assert.deepEqual(extractJson(lastIsNotJson), { status: 'ok', data: { rows_read: 1 } });

    const lastIsAnArray = `${first}\n\`\`\`json\n[1, 2, 3]\n\`\`\``;
    assert.deepEqual(extractJson(lastIsAnArray).data, { rows_read: 1 });

    const lastIsSomethingElse = `${first}\n\`\`\`json\n{"chart": "bar"}\n\`\`\``;
    assert.deepEqual(extractJson(lastIsSomethingElse).data, { rows_read: 1 });
  });

  test('cutOffInside: the part of the answer the text ended in', () => {
    assert.equal(cutOffInside('{"rows_read": 5, "subscriptions": [{"name": "A"}, {"na'), 'subscriptions');
    assert.equal(cutOffInside('{"subscriptions": [{"name": "A"}], "problems": [{"kind": "ot'), 'problems');
    assert.equal(cutOffInside('{"subscriptions": [{"name": "A: b, {c"}],'), '');
    assert.equal(cutOffInside('{"subscriptions": [{"name": "A"}]}'), '');
  });

  test('toCount and figuresIn: counts and figures written in words', () => {
    assert.deepEqual([12, '12', '12x', '44 times', 0, '', 'twelve', 2.5].map(toCount), [12, 12, 12, 44, null, null, null, null]);
    assert.deepEqual(figuresIn('Rose from $9.99 to 1,010.99 on 2026-07-14 (was .99 on 14.07.2026)'), [999, 101099, 99]);
    assert.deepEqual(figuresIn(undefined), []);
  });

  test('without a fence, takes the largest {...} span', () => {
    const got = extractJson('Sure {see below}. {"a": {"b": [1, 2]}, "note": "a } in a string"} Thanks {ok}.');
    assert.deepEqual(got, { status: 'ok', data: { a: { b: [1, 2] }, note: 'a } in a string' } });
  });

  test('repairs comments', () => {
    const got = extractJson('{\n  // my count\n  "rows_read": 5, /* all of them */ "note": "see https://example.test/x"\n}');
    assert.deepEqual(got, { status: 'repaired', data: { rows_read: 5, note: 'see https://example.test/x' } });
  });

  test('repairs curly quotes', () => {
    const got = extractJson('{\u201Cname\u201D: \u201CBean\u2019s\u201D, \u201Crows_read\u201D: 5}');
    assert.deepEqual(got, { status: 'repaired', data: { name: "Bean's", rows_read: 5 } });
  });

  test('repairs trailing commas, also inside a fenced block', () => {
    const got = extractJson('```json\n{"list": [1, 2, ], "note": "a,]",}\n```');
    assert.deepEqual(got, { status: 'repaired', data: { list: [1, 2], note: 'a,]' } });
  });

  test('a text that ends inside the object is cut back to the last complete array entry', () => {
    const got = extractJson('```json\n{"rows_read": 3, "subscriptions": [{"name": "A"}, {"name": "B"}, {"na');
    assert.deepEqual(got, { status: 'cut_off', data: { rows_read: 3, subscriptions: [{ name: 'A' }, { name: 'B' }] } });
  });

  test('a cut-off text keeps the arrays that were complete', () => {
    const got = extractJson('{"subscriptions": [{"name": "A"}], "problems": [{"name": "B", "note": "x"},\n {"name": "C", "no');
    assert.deepEqual(got, { status: 'cut_off', data: { subscriptions: [{ name: 'A' }], problems: [{ name: 'B', note: 'x' }] } });
  });

  test('a cut-off text with no complete array entry is not scorable', () => {
    assert.deepEqual(extractJson('{"rows_read": 3, "subscriptions": [{"na'), { status: 'none', data: null });
  });

  test('no JSON at all', () => {
    assert.deepEqual(extractJson('I could not open the file, sorry.'), { status: 'none', data: null });
    assert.deepEqual(extractJson(''), { status: 'none', data: null });
    assert.deepEqual(extractJson(/** @type {any} */ (undefined)), { status: 'none', data: null });
    assert.deepEqual(extractJson('The list is [1, 2, 3].'), { status: 'none', data: null });
  });
});

describe('toCents: numbers and "not given" (section 3, points 2 and 3)', () => {
  test('a JSON number is taken as given, without sign', () => {
    assert.equal(toCents(12.99), 1299);
    assert.equal(toCents(2639.56), 263956);
    assert.equal(toCents(15), 1500);
    assert.equal(toCents(-5.5), 550);
  });

  test('strings in US, German and Indian form', () => {
    assert.equal(toCents('$1,234.56'), 123456);
    assert.equal(toCents('1.234,56 \u20AC'), 123456);
    assert.equal(toCents('\u20B91,23,456.00'), 12345600);
    assert.equal(toCents('12'), 1200);
    assert.equal(toCents('12,5'), 1250);
    assert.equal(toCents('1.234'), 123400);
    assert.equal(toCents('1,234'), 123400);
    assert.equal(toCents('USD 9.99'), 999);
    assert.equal(toCents('Rs. 1,234.50'), 123450);
    assert.equal(toCents('1.234,50 kr.'), 123450);
  });

  test('a minus, DR or S is ignored', () => {
    assert.equal(toCents('-45.00'), 4500);
    assert.equal(toCents('45.00-'), 4500);
    assert.equal(toCents('45.00 DR'), 4500);
    assert.equal(toCents('45,00 S'), 4500);
  });

  test('not given', () => {
    for (const value of [0, 0.0, null, undefined, '', '  ', '0.00', 'YYYY-MM-DD', 'n/a', true, {}, []]) {
      assert.equal(toCents(value), null, `toCents(${JSON.stringify(value)})`);
    }
  });
});

describe('normName: names (section 3, point 4)', () => {
  test('lower-case, no accents, letters and digits only', () => {
    assert.equal(normName('VOXTUNE Music!'), 'voxtunemusic');
    assert.equal(normName('Caf\u00E9 Cr\u00E8me 24/7'), 'cafecreme247');
    assert.equal(normName('ZQ *SVC 4471'), 'zqsvc4471');
    assert.equal(normName('APPDEPOT.COM/BILL'), 'appdepotcombill');
    assert.equal(normName(null), '');
    assert.equal(normName(undefined), '');
  });
});

describe('readDates: dates (section 3, point 5)', () => {
  test('YYYY-MM-DD is read as written', () => {
    assert.deepEqual(readDates('2026-12-07'), ['2026-12-07']);
  });

  test('a slash date that could be either gives both readings', () => {
    assert.deepEqual(readDates('07/12/2026'), ['2026-12-07', '2026-07-12']);
    assert.deepEqual(readDates('17/09/2026'), ['2026-09-17']);
    assert.deepEqual(readDates('09/17/2026'), ['2026-09-17']);
    assert.deepEqual(readDates('5/5/2026'), ['2026-05-05']);
  });

  test('dot, dash and month-name forms are day first', () => {
    assert.deepEqual(readDates('07.12.2026'), ['2026-12-07']);
    assert.deepEqual(readDates('07-12-2026'), ['2026-12-07']);
    assert.deepEqual(readDates('7 Dec 2026'), ['2026-12-07']);
    assert.deepEqual(readDates('07 December 2026'), ['2026-12-07']);
  });

  test('not given, or not a real date', () => {
    for (const value of ['YYYY-MM-DD', '', null, undefined, 0, '2026-02-30', '31/04/2026', '13.13.2026', 'last week']) {
      assert.deepEqual(readDates(value), [], `readDates(${JSON.stringify(value)})`);
    }
  });
});
