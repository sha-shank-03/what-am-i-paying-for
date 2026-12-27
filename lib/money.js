// @ts-check
// Money is always an integer number of minor units (cents, pence, paise).

/**
 * @param {number} minor integer minor units, may be negative
 * @param {{decimal?: string, group?: string, indian?: boolean, sign?: 'minus'|'none'|'plus'}} [opt]
 */
export function formatMoney(minor, opt = {}) {
  const decimal = opt.decimal ?? '.';
  const group = opt.group ?? '';
  const neg = minor < 0;
  const abs = Math.abs(minor);
  const whole = String(Math.floor(abs / 100));
  const frac = String(abs % 100).padStart(2, '0');
  let grouped = whole;
  if (group) {
    if (opt.indian) {
      // 12,34,567 : last three digits, then groups of two
      const last3 = whole.slice(-3);
      let rest = whole.slice(0, -3);
      const chunks = [];
      while (rest.length > 2) {
        chunks.unshift(rest.slice(-2));
        rest = rest.slice(0, -2);
      }
      if (rest) chunks.unshift(rest);
      grouped = chunks.length ? `${chunks.join(group)}${group}${last3}` : last3;
    } else {
      grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, group);
    }
  }
  const body = `${grouped}${decimal}${frac}`;
  const sign = opt.sign ?? 'minus';
  if (sign === 'none') return body;
  if (neg) return `-${body}`;
  return sign === 'plus' ? `+${body}` : body;
}

/** @param {number} units e.g. 9.99 */
export function minor(units) {
  return Math.round(units * 100);
}
