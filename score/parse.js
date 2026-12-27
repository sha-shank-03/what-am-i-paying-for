// @ts-check
// Reading an answer (docs/SCORING.md, section 3): finding the JSON in a reply,
// and reading numbers, names and dates in a tolerant way.
// Runs in Node and in a browser: no imports, no Node globals.

/** @typedef {'ok'|'repaired'|'cut_off'|'none'} ReadStatus */

/** A fenced block is the answer only when it holds one of these keys. */
const ANSWER_KEYS = ['subscriptions', 'problems', 'fees', 'not_sure', 'rows_read'];

// ---------------------------------------------------------------------------
// Section 3, point 1: finding the JSON
// ---------------------------------------------------------------------------

/**
 * Find the answer JSON in a chat reply.
 *
 * Order, as the rules say: the last fenced code block that parses as a JSON
 * object and holds at least one key of the answer shape; else the largest `{...}` span; else that span after the fixed repair
 * list (comments, curly quotes, trailing commas, tried after each step); else,
 * when the text ends inside the object, the span cut back to its last complete
 * array entry with the open brackets closed.
 *
 * @param {string} replyText
 * @returns {{ status: ReadStatus, data: Record<string, any> | null }}
 */
export function extractJson(replyText) {
  const text = typeof replyText === 'string' ? replyText : '';

  const blocks = fencedBlocks(text);
  for (let i = blocks.length - 1; i >= 0; i--) {
    const data = parseObject(blocks[i]);
    if (data && ANSWER_KEYS.some((key) => key in data)) return { status: 'ok', data };
  }

  const span = largestBraceSpan(text);
  if (!span) return { status: 'none', data: null };

  let body = span.text;
  let data = parseObject(body);
  if (data) return { status: 'ok', data };

  for (const repair of [removeComments, straightenQuotes, removeTrailingCommas]) {
    body = repair(body);
    data = parseObject(body);
    if (data) return { status: 'repaired', data };
  }

  if (span.open) {
    const closed = closeCutOff(body);
    data = closed === null ? null : parseObject(closed);
    if (data) return { status: 'cut_off', data };
  }
  return { status: 'none', data: null };
}

/**
 * For a reply whose JSON was cut off: the top-level key whose value the text
 * ended in ('' when it ended between two of them, or before the first).
 * @param {string} replyText
 * @returns {string}
 */
export function cutOffInside(replyText) {
  const span = largestBraceSpan(typeof replyText === 'string' ? replyText : '');
  if (!span || !span.open) return '';
  const text = straightenQuotes(removeComments(span.text));
  let depth = 0;
  let key = '';
  let word = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      const start = i + 1;
      for (i = start; i < text.length && text[i] !== '"'; i++) if (text[i] === '\\') i++;
      if (depth === 1) word = text.slice(start, i);
    } else if (ch === ':' && depth === 1) {
      key = word;
    } else if (ch === ',' && depth === 1) {
      key = '';
    } else if (ch === '{' || ch === '[') {
      depth++;
    } else if (ch === '}' || ch === ']') {
      depth--;
      if (depth === 1) key = '';
    }
  }
  return key;
}

/**
 * @param {string} text
 * @returns {Record<string, any> | null} the parsed value when it is a JSON object, else null
 */
function parseObject(text) {
  try {
    const value = JSON.parse(text.trim());
    return value !== null && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

/**
 * The contents of every fenced code block (``` or ~~~), in order, without
 * the language word after the opening fence.
 * @param {string} text
 * @returns {string[]}
 */
function fencedBlocks(text) {
  const blocks = [];
  const fence = /(`{3,}|~{3,})([\s\S]*?)\1/g;
  for (const match of text.matchAll(fence)) {
    blocks.push(match[2].replace(/^[ \t]*[A-Za-z0-9_+.-]*[ \t]*\r?\n?/, ''));
  }
  return blocks;
}

/**
 * The largest top-level `{...}` span in the text. A span that is never closed
 * runs to the end of the text and is marked `open` ("the text ends inside the
 * object"). Brackets inside JSON strings and comments are not counted.
 * @param {string} text
 * @returns {{ text: string, open: boolean } | null}
 */
function largestBraceSpan(text) {
  /** @type {{ start: number, end: number, open: boolean } | null} */
  let best = null;
  /** @param {number} start @param {number} end @param {boolean} open */
  const keep = (start, end, open) => {
    if (!best || end - start > best.end - best.start) best = { start, end, open };
  };

  let depth = 0;
  let start = -1;
  /** @type {StringState} */
  let inString = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (depth === 0) {
      if (ch === '{') {
        depth = 1;
        start = i;
      }
    } else if (inString) {
      if (ch === '\\') i++;
      else if (closesString(inString, ch)) inString = '';
    } else if (opensString(ch)) {
      inString = opensString(ch);
    } else if (ch === '/' && text[i + 1] === '/') {
      const eol = text.indexOf('\n', i);
      i = eol === -1 ? text.length : eol;
    } else if (ch === '/' && text[i + 1] === '*') {
      const close = text.indexOf('*/', i + 2);
      i = close === -1 ? text.length : close + 1;
    } else if (ch === '{' || ch === '[') {
      depth++;
    } else if (ch === '}' || ch === ']') {
      depth--;
      if (depth === 0) keep(start, i + 1, false);
    }
  }
  if (depth > 0) keep(start, text.length, true);

  const found = /** @type {{ start: number, end: number, open: boolean } | null} */ (best);
  return found ? { text: text.slice(found.start, found.end), open: found.open } : null;
}

/**
 * Repair 1: remove `//` and `/* *\/` comments that stand outside JSON strings.
 * A string may still be delimited by curly quotes at this point (they are
 * straightened in repair 2), so those count as string delimiters here too:
 * the `//` of a web address inside a quoted string is text, not a comment.
 * @param {string} text
 */
function removeComments(text) {
  let out = '';
  /** @type {StringState} */
  let inString = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      out += ch;
      if (ch === '\\' && i + 1 < text.length) out += text[++i];
      else if (closesString(inString, ch)) inString = '';
    } else if (opensString(ch)) {
      inString = opensString(ch);
      out += ch;
    } else if (ch === '/' && text[i + 1] === '/') {
      const eol = text.indexOf('\n', i);
      i = eol === -1 ? text.length : eol - 1;
    } else if (ch === '/' && text[i + 1] === '*') {
      const close = text.indexOf('*/', i + 2);
      i = close === -1 ? text.length : close + 1;
    } else {
      out += ch;
    }
  }
  return out;
}

const CURLY_DOUBLE = '\u201C\u201D\u201E\u201F';
const CURLY_SINGLE = '\u2018\u2019\u201A\u201B';

/**
 * Which kind of quote opened the string the reader is in ('' = not in a string).
 * @typedef {''|'straight'|'curly'} StringState
 */

/**
 * @param {string} ch
 * @returns {StringState} the kind of string this character opens, '' when it opens none
 */
function opensString(ch) {
  if (ch === '"') return 'straight';
  return CURLY_DOUBLE.includes(ch) ? 'curly' : '';
}

/**
 * A string opened by a straight quote ends at the next straight quote. One
 * opened by a curly quote ends at the next double quote of either kind.
 * @param {StringState} opener @param {string} ch
 * @returns {boolean}
 */
function closesString(opener, ch) {
  return ch === '"' || (opener === 'curly' && CURLY_DOUBLE.includes(ch));
}

/**
 * Repair 2: replace curly quotes with straight ones. A curly double quote
 * found inside a string that straight quotes delimit is written as `\"`, so
 * the string stays one string.
 * @param {string} text
 */
function straightenQuotes(text) {
  let out = '';
  /** @type {StringState} */
  let opener = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const curly = CURLY_DOUBLE.includes(ch);
    if (CURLY_SINGLE.includes(ch)) {
      out += "'";
    } else if (opener === '') {
      opener = opensString(ch);
      out += curly ? '"' : ch;
    } else if (ch === '\\' && i + 1 < text.length) {
      out += ch + text[++i];
    } else if (opener === 'straight') {
      if (ch === '"') opener = '';
      out += curly ? '\\"' : ch;
    } else {
      // opened by a curly quote: the next double quote of either kind closes it
      if (closesString(opener, ch)) opener = '';
      out += curly ? '"' : ch;
    }
  }
  return out;
}

/**
 * Repair 3: remove trailing commas before `]` or `}` (outside JSON strings).
 * @param {string} text
 */
function removeTrailingCommas(text) {
  let out = '';
  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      out += ch;
      if (ch === '\\' && i + 1 < text.length) out += text[++i];
      else if (ch === '"') inString = false;
    } else if (ch === '"') {
      inString = true;
      out += ch;
    } else if (ch === ',' && closesNext(text, i + 1)) {
      // a trailing comma: dropped
    } else {
      out += ch;
    }
  }
  return out;
}

/**
 * @param {string} text @param {number} from
 * @returns {boolean} true when the next character that is not white space is `]` or `}`
 */
function closesNext(text, from) {
  let i = from;
  while (i < text.length && /\s/.test(text[i])) i++;
  return text[i] === ']' || text[i] === '}';
}

/**
 * Last resort for a text that ends inside the object: cut back to the last
 * complete array entry and close the brackets that are open at that point.
 * @param {string} text starts at the opening `{`
 * @returns {string | null} null when no array entry is complete
 */
function closeCutOff(text) {
  /** @type {string[]} */
  const open = [];
  /** @type {{ at: number, closers: string } | null} */
  let safe = null;
  /** @param {number} at */
  const mark = (at) => {
    const closers = open.map((b) => (b === '{' ? '}' : ']')).reverse().join('');
    safe = { at, closers };
  };

  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (ch === '\\') i++;
      else if (ch === '"') inString = false;
    } else if (ch === '"') {
      inString = true;
    } else if (ch === '{' || ch === '[') {
      open.push(ch);
    } else if (ch === '}' || ch === ']') {
      open.pop();
      if (open.at(-1) === '[') mark(i + 1); // an entry of an array just ended
    } else if (ch === ',' && open.at(-1) === '[') {
      mark(i); // the entry before this comma is complete
    }
  }

  const cut = /** @type {{ at: number, closers: string } | null} */ (safe);
  return cut ? text.slice(0, cut.at) + cut.closers : null;
}

// ---------------------------------------------------------------------------
// Section 3, points 2 and 3: numbers, and "not given"
// ---------------------------------------------------------------------------

/**
 * Read a money value as whole cents, without sign.
 *
 * A JSON number is taken as given. A string is stripped of currency signs,
 * letters and spaces; the last `.` or `,` followed by one or two digits at the
 * end is the decimal mark, every other one is a thousands mark.
 * `0`, `null`, `""`, a missing field and template text all mean "not given".
 *
 * A `.` written straight after a letter belongs to the currency sign ("Rs.",
 * "kr."), so "Rs.99" is 99.00. Any other mark in front of the first digit is
 * read by the rule above: "$.99" and ",99" are 0.99.
 *
 * @param {unknown} value
 * @returns {number | null} integer cents (always above zero), or null when not given
 */
export function toCents(value) {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return null;
    return positiveInteger(Math.round(Math.abs(value) * 100));
  }
  if (typeof value !== 'string') return null;

  const digits = value
    .replace(/(\p{L})\./gu, '$1') // the dot of a currency sign such as "Rs."
    .replace(/[^0-9.,]/g, '')
    .replace(/[.,]+$/, ''); // a mark with no digit after it: "384,-", "45.00."
  if (!/[0-9]/.test(digits)) return null;
  const decimal = /[.,]([0-9]{1,2})$/.exec(digits);
  const whole = (decimal ? digits.slice(0, decimal.index) : digits).replace(/[.,]/g, '');
  const fraction = decimal ? decimal[1].padEnd(2, '0') : '00';
  return positiveInteger(Number(whole || '0') * 100 + Number(fraction));
}

/**
 * Read a count. A JSON number must be whole; text gives its first whole
 * number ("12x", "44 times").
 * @param {unknown} value
 * @returns {number | null} a whole number above zero, or null when not given
 */
export function toCount(value) {
  if (typeof value === 'number') return positiveInteger(Math.abs(value));
  const first = typeof value === 'string' ? /\d+/.exec(value) : null;
  return first ? positiveInteger(Number(first[0])) : null;
}

/**
 * Every number written in a free text, as whole cents. Dates are left out, so
 * the day of "2026-06-19" is not read as a price.
 * @param {unknown} text
 * @returns {number[]}
 */
export function figuresIn(text) {
  if (typeof text !== 'string') return [];
  const plain = text
    .replace(/\b\d{4}-\d{1,2}(?:-\d{1,2})?\b/g, ' ')
    .replace(/\b\d{1,2}([./-])\d{1,2}\1\d{2,4}\b/g, ' ');
  return [...plain.matchAll(/\d[\d.,]*\d|\d|[.,]\d{1,2}(?!\d)/g)]
    .map((match) => toCents(match[0]))
    .filter((cents) => cents !== null);
}

/** @param {number} n @returns {number | null} */
function positiveInteger(n) {
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

// ---------------------------------------------------------------------------
// Section 3, point 4: names
// ---------------------------------------------------------------------------

/**
 * Normalise a name: lower-case, accents removed, everything except letters
 * and digits removed. Anything that is not a string or number gives ''.
 * @param {unknown} text
 * @returns {string}
 */
export function normName(text) {
  return wordsOf(text).join('');
}

/**
 * The words of a name, normalised the same way.
 * @param {unknown} text
 * @returns {string[]}
 */
export function wordsOf(text) {
  if (typeof text !== 'string' && typeof text !== 'number') return [];
  return String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word !== '');
}

// ---------------------------------------------------------------------------
// Section 3, point 5: dates
// ---------------------------------------------------------------------------

const MONTH_NAMES = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];

/**
 * Every calendar date a value could mean, as 'YYYY-MM-DD' strings.
 *
 * Read: `YYYY-MM-DD`, `DD/MM/YYYY`, `MM/DD/YYYY`, `DD.MM.YYYY`, `DD-MM-YYYY`
 * and `D Mon YYYY`. A slash date that could be day-first or month-first gives
 * both readings. Template text, '' and anything that is not a real date give
 * an empty array.
 *
 * @param {unknown} value
 * @returns {string[]}
 */
export function readDates(value) {
  if (typeof value !== 'string') return [];
  const text = value.trim();
  /** @type {string[]} */
  const dates = [];
  /** @param {string|number} year @param {string|number} month @param {string|number} day */
  const add = (year, month, day) => {
    const iso = isoDate(Number(year), Number(month), Number(day));
    if (iso && !dates.includes(iso)) dates.push(iso);
  };

  let m;
  if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ].*)?$/.exec(text))) {
    add(m[1], m[2], m[3]);
  } else if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text))) {
    add(m[3], m[2], m[1]); // day first
    add(m[3], m[1], m[2]); // month first
  } else if ((m = /^(\d{1,2})([.-])(\d{1,2})\2(\d{4})$/.exec(text))) {
    add(m[4], m[3], m[1]);
  } else if ((m = /^(\d{1,2})[\s.-]*([A-Za-z]{3,9})\.?,?[\s.-]*(\d{4})$/.exec(text))) {
    const word = m[2].toLowerCase();
    const month = MONTH_NAMES.findIndex((name) => name.startsWith(word)) + 1;
    if (month) add(m[3], month, m[1]);
  }
  return dates;
}

/**
 * @param {number} year @param {number} month 1-12 @param {number} day
 * @returns {string | null} 'YYYY-MM-DD', or null when there is no such day
 */
function isoDate(year, month, day) {
  if (month < 1 || month > 12 || day < 1) return null;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day > daysInMonth) return null;
  const pad = (/** @type {number} */ n) => String(n).padStart(2, '0');
  return `${String(year).padStart(4, '0')}-${pad(month)}-${pad(day)}`;
}
