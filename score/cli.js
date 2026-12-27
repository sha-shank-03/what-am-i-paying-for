#!/usr/bin/env node
// @ts-check
// Score one reply against one answer key.
//
//   node score/cli.js <key.json> <reply.txt> [--json]
//
// Prints the scorecard, or the result as JSON with --json.
// Exit code: 0 when the answer is scorable, 2 when it is not, 1 on a usage or file error.

import { readFileSync } from 'node:fs';
import process from 'node:process';
import { scoreAnswer, formatReport } from './score.js';

const USAGE = 'Usage: node score/cli.js <key.json> <reply.txt> [--json]';

/** @param {string} message @returns {never} */
function fail(message) {
  console.error(message);
  process.exit(1);
}

const args = process.argv.slice(2);
const flags = args.filter((arg) => arg.startsWith('--'));
const files = args.filter((arg) => !arg.startsWith('--'));
if (files.length !== 2 || flags.some((flag) => flag !== '--json')) fail(USAGE);

const [keyPath, replyPath] = files;
let key;
let reply;
try {
  key = JSON.parse(readFileSync(keyPath, 'utf8'));
} catch (error) {
  fail(`Cannot read the answer key ${keyPath}: ${/** @type {Error} */ (error).message}`);
}
if (key === null || typeof key !== 'object' || !Array.isArray(key.subscriptions) || key.items === null || typeof key.items !== 'object') {
  fail(`${keyPath} is not an answer key: it needs "subscriptions" and "items" (see docs/KEY-FORMAT.md)`);
}
try {
  reply = readFileSync(replyPath, 'utf8');
} catch (error) {
  fail(`Cannot read the reply ${replyPath}: ${/** @type {Error} */ (error).message}`);
}

const result = scoreAnswer(key, reply);
console.log(flags.includes('--json') ? JSON.stringify(result, null, 2) : formatReport(result, key));
process.exitCode = result.scorable ? 0 : 2;
