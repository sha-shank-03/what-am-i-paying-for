// @ts-check
// Calendar helpers. Dates are plain 'YYYY-MM-DD' strings, handled in UTC.

/** @param {string} iso */
export function toDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** @param {Date} date */
export function toIso(date) {
  return date.toISOString().slice(0, 10);
}

/** @param {string} iso @param {number} days */
export function addDays(iso, days) {
  const d = toDate(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return toIso(d);
}

/** 0 = Sunday ... 6 = Saturday @param {string} iso */
export function weekday(iso) {
  return toDate(iso).getUTCDay();
}

/** @param {number} year @param {number} month 1-12 */
export function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** @param {number} year @param {number} month 1-12 @param {number} day clamps to month end */
export function ymd(year, month, day) {
  const d = Math.min(day, daysInMonth(year, month));
  return `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** Move a weekend date to the Friday before. @param {string} iso */
export function previousBusinessDay(iso) {
  let d = iso;
  while (weekday(d) === 0 || weekday(d) === 6) d = addDays(d, -1);
  return d;
}

/** Move a weekend date to the Monday after. @param {string} iso */
export function nextBusinessDay(iso) {
  let d = iso;
  while (weekday(d) === 0 || weekday(d) === 6) d = addDays(d, 1);
  return d;
}

/** @param {string} iso */
export function parts(iso) {
  const [y, m, d] = iso.split('-');
  return { y, m, d, yy: y.slice(2) };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** @param {string} iso */
export function monthShort(iso) {
  return MONTHS[Number(iso.slice(5, 7)) - 1];
}
