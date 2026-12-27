// @ts-check
// Small seeded random number generator, so every run of the generator
// produces the same statements byte for byte.

/** @param {string} text */
export function seedFromText(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * mulberry32
 * @param {number} seed
 */
export function makeRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    /** integer in [lo, hi] */
    int(/** @type {number} */ lo, /** @type {number} */ hi) {
      return lo + Math.floor(next() * (hi - lo + 1));
    },
    /** @template T @param {readonly T[]} list @returns {T} */
    pick(list) {
      return list[Math.floor(next() * list.length)];
    },
    /** true with probability p */
    chance(/** @type {number} */ p) {
      return next() < p;
    },
    /** string of n digits */
    digits(/** @type {number} */ n) {
      let s = '';
      for (let i = 0; i < n; i++) s += String(Math.floor(next() * 10));
      return s;
    },
  };
}
