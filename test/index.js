// @ts-check
// Makes `node --test test/` work on Node 22.
//
// Node 22 no longer searches a directory given to --test. It runs the
// directory as a module, which means this file, so this file loads every
// *.test.js beside it.
//
// When the test runner finds this file by a pattern instead (plain
// `node --test`), it finds the test files the same way. Then this file does
// nothing, so that no test runs twice.

import { readdirSync } from 'node:fs';
import { basename } from 'node:path';
import process from 'node:process';

const underTestRunner = process.env.NODE_TEST_CONTEXT !== undefined;
const foundByPattern = underTestRunner && basename(process.argv[1] ?? '') === 'index.js';

if (!foundByPattern) {
  const here = new URL('.', import.meta.url);
  for (const name of readdirSync(here).sort()) {
    if (name.endsWith('.test.js')) await import(new URL(name, here).href);
  }
}
