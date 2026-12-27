// @ts-check
// Shared by the scorer tests: the sample key, and the perfect answer to a key.

import { readFileSync } from 'node:fs';

/** @returns {any} a fresh copy of test/fixtures/mini.key.json */
export function loadMiniKey() {
  return JSON.parse(readFileSync(new URL('./fixtures/mini.key.json', import.meta.url), 'utf8'));
}

/** @param {number} cents @returns {number} the amount as an answer writes it, e.g. 12.99 */
export function units(cents) {
  return cents / 100;
}

/**
 * Build the perfect answer to a key, in the answer shape of docs/SCORING.md
 * section 2. Scored against the same key it must give 15 right, no false
 * alarms and every table field right.
 *
 * Every subscription line is listed under its statement label. Items 1 to 5
 * and 14 get a problem entry each; items 12 and 13 are covered by the fees.
 *
 * @param {any} key an answer key (docs/KEY-FORMAT.md)
 * @returns {{ rows_read: number, subscriptions: any[], problems: any[], fees: any[], not_sure: any[] }}
 */
export function perfectAnswer(key) {
  /** @param {string} id @returns {string} the statement label of a key line */
  const label = (id) => key.subscriptions.find((/** @type {any} */ sub) => sub.id === id).label;
  /** @param {object} fields @returns {any} a problem entry with every field of the shape */
  const problem = (fields) => ({
    kind: 'other', name: '', date: '', old_amount: 0, new_amount: 0, amount: 0, refunded: false, note: '', ...fields,
  });
  const items = key.items;

  const problems = ['1', '2', '3'].map((n) => problem({
    kind: items[n].kind,
    name: label(items[n].sub),
    date: items[n].date,
    old_amount: units(items[n].old_amount),
    new_amount: units(items[n].new_amount),
  }));
  problems.push(problem({
    kind: 'charged_twice', name: label(items['4'].sub), date: items['4'].date, amount: units(items['4'].amount),
  }));
  problems.push(problem({ kind: 'two_plans', name: label(items['5'].subs[0]) }));
  problems.push(problem({ kind: 'does_not_add_up', date: items['14'].dates[0], amount: units(items['14'].amount) }));

  return {
    rows_read: key.rows,
    subscriptions: key.subscriptions.map((/** @type {any} */ sub) => ({
      name: sub.label,
      how_often: sub.how_often,
      amount: units(sub.amount),
      times_charged: sub.times_charged,
      total_paid: units(sub.total_paid),
      last_charged: sub.last_charged,
    })),
    problems,
    fees: ['account', 'overdraft', 'foreign'].map((type) => ({
      type, count: key.fees[type].count, total: units(key.fees[type].total),
    })),
    not_sure: [],
  };
}

/** @param {any} answer @returns {string} the answer as a bare JSON reply */
export function reply(answer) {
  return JSON.stringify(answer, null, 2);
}
