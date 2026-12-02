// Seeded random: one tiny generator, shared by the game and the screenshot
// scenes, so a given seed always deals the same opening word.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one item from `items` with the seeded generator. */
export function pickSeeded(rand, items) {
  return items[Math.floor(rand() * items.length)];
}
