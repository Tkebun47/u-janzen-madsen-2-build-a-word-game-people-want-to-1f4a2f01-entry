// LETTERBURN tuning, palette and letter values. One clear job: the numbers
// every other module reads, so a balance change lives in exactly one place.
export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  bg: '#171310',
  bg2: '#211a15',
  panel: '#26201a',
  panelEdge: '#4a3a28',
  ink: '#f5ead6',
  dim: '#b8a88f',
  faint: '#7d6f5c',
  ember: '#ff7a2e',
  emberHot: '#ffb347',
  flame: '#ff4d2e',
  gold: '#e8b64c',
  leaf: '#8fce6e',
  bad: '#e5484d',
  tile: '#2e2620',
  tileEdge: '#57493a',
  burnt: '#191411',
};

// Scrabble-style letter values: rare letters pay more, so a long word built
// from rare letters is worth reaching for — and worth the burn it causes.
export const LETTER_VALUES = {
  a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5, l: 1,
  m: 3, n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4, w: 4, x: 8,
  y: 4, z: 10,
};

// The chain's starting words: free — a starting word burns no charges.
// One is picked per game (seeded), so repeat games do not all open on EMBER.
export const START_WORDS = ['EMBER', 'FLAME', 'STONE', 'RIVER', 'CLOUD', 'BRAVE', 'OCEAN', 'LIGHT'];

export const RULES = {
  minWordLength: 3,
  maxWordLength: 8,
  chargesPerLetter: 5,
  strikesToLose: 3,
  // Seconds on the clock for one turn: 15, one less every 4 chain links, never below 8.
  turnSecondsBase: 15,
  turnSecondsStep: 4,
  turnSecondsMin: 8,
  // Score: letter values + 2 per letter past 3, times the streak multiplier.
  lengthBonusPerLetter: 2,
  // Streak multiplier: x1 for streaks 0-3, x2 for 4-7, x3 for 8+.
  streakStep: 4,
  streakMax: 3,
  // Flat bonus for each letter your word burns down to zero charges.
  burnoutBonus: 10,
};

export const SCREENS = {
  TITLE: 'title',
  PLAY: 'play',
  PAUSE: 'pause',
  OVER: 'over',
};
