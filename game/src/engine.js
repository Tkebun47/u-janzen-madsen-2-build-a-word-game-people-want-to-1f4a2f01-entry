// LETTERBURN's rules, in one place: the chain, the burn, the score, the
// strikes and the clock. Rendering never changes state; input only calls
// submitWord / clearInput / tick. A word game is its rules, so this file is
// the game — everything else is a window onto it.
import { LETTER_VALUES, RULES, SCREENS, START_WORDS } from './config.js';
import { isWord } from './words.js';
import { mulberry32, pickSeeded } from './random.js';

export const REJECT = {
  TOO_SHORT: 'too-short',
  WRONG_LETTER: 'wrong-letter',
  BURNT_LETTER: 'burnt-letter',
  ALREADY_PLAYED: 'already-played',
  NOT_A_WORD: 'not-a-word',
  TIMEOUT: 'timeout',
  CHAIN_DEAD: 'chain-dead',
};

/** The chain's next letter: the last letter of the last word played. */
export function nextLetter(chain) {
  const last = chain[chain.length - 1];
  return last[last.length - 1];
}

/** Seconds on the clock for the coming turn: shorter as the chain grows. */
export function turnSeconds(chainLength) {
  const cut = Math.floor(chainLength / RULES.turnSecondsStep);
  return Math.max(RULES.turnSecondsMin, RULES.turnSecondsBase - cut);
}

/** Streak multiplier: x1, then x2 from a 4-streak, x3 from an 8-streak. */
export function streakMultiplier(streak) {
  return 1 + Math.min(RULES.streakMax - 1, Math.floor(streak / RULES.streakStep));
}

export class Game {
  constructor(seed = 1) {
    this.seed = seed;
    this.best = 0;
    this.reset(seed);
  }

  reset(seed = this.seed) {
    // Seeded pick of the opening word, so a screenshot seed replays exactly.
    const rand = mulberry32(seed * 2654435761 + 97);
    const start = pickSeeded(rand, START_WORDS);
    this.seed = seed;
    this.screen = SCREENS.TITLE;
    this.chain = [start.toLowerCase()];
    this.used = new Set([start.toLowerCase()]);
    this.charges = Array(26).fill(RULES.chargesPerLetter);
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.strikes = 0;
    this.wordsPlayed = 0;
    this.bestWord = null;
    this.bestWordScore = 0;
    this.lettersBurntOut = 0;
    this.input = '';
    this.timer = turnSeconds(this.chain.length);
    this.timerLimit = this.timer;
    this.frozen = false;
    this.overReason = null;
    this.feedback = {
      kind: 'info',
      title: 'THE CHAIN IS LIT',
      lines: [`Play a word starting with ${nextLetter(this.chain).toUpperCase()} — the last letter of ${this.chain[0].toUpperCase()}.`],
    };
    this.lastBurned = [];
    this.showHelp = false;
  }

  get requiredLetter() {
    return nextLetter(this.chain);
  }

  get lettersLeft() {
    return this.charges.reduce((sum, c) => sum + c, 0);
  }

  /** Letters that can no longer appear in any word. */
  burntLetters() {
    const out = [];
    for (let i = 0; i < 26; i += 1) if (this.charges[i] === 0) out.push(String.fromCharCode(97 + i));
    return out;
  }

  start() {
    if (this.screen === SCREENS.TITLE || this.screen === SCREENS.OVER) {
      if (this.screen === SCREENS.OVER) this.reset(this.seed);
      this.screen = SCREENS.PLAY;
      this.timer = turnSeconds(this.chain.length);
      this.timerLimit = this.timer;
    }
  }

  togglePause() {
    if (this.screen === SCREENS.PLAY) this.screen = SCREENS.PAUSE;
    else if (this.screen === SCREENS.PAUSE) this.screen = SCREENS.PLAY;
  }

  typeLetter(letter) {
    if (this.screen !== SCREENS.PLAY) return;
    if (this.input.length >= RULES.maxWordLength) return;
    this.input += letter.toLowerCase();
  }

  backspace() {
    this.input = this.input.slice(0, -1);
  }

  clearInput() {
    this.input = '';
  }

  /** One clock tick (dt seconds). A timeout is a strike. */
  tick(dt) {
    if (this.screen !== SCREENS.PLAY || this.frozen) return;
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer = 0;
      this.addStrike(REJECT.TIMEOUT, `TIME RAN OUT — no word in ${this.timerLimit}s. That is a strike.`);
    }
  }

  /** Score a word before the streak multiplier: letter values + length bonus. */
  baseScore(word) {
    let letters = 0;
    for (const ch of word) letters += LETTER_VALUES[ch] ?? 1;
    const lengthBonus = Math.max(0, word.length - RULES.minWordLength) * RULES.lengthBonusPerLetter;
    return { letters, lengthBonus, base: letters + lengthBonus };
  }

  /** Why a word cannot be played, or null when it can. Checked in the order a player reads them. */
  rejectReason(word) {
    if (word.length < RULES.minWordLength) return REJECT.TOO_SHORT;
    if (word[0] !== this.requiredLetter) return REJECT.WRONG_LETTER;
    for (const ch of word) {
      if (this.charges[ch.charCodeAt(0) - 97] === 0) return REJECT.BURNT_LETTER;
    }
    if (this.used.has(word)) return REJECT.ALREADY_PLAYED;
    if (!isWord(word)) return REJECT.NOT_A_WORD;
    return null;
  }

  rejectMessage(word, reason) {
    const need = this.requiredLetter.toUpperCase();
    switch (reason) {
      case REJECT.TOO_SHORT:
        return `TOO SHORT — "${word.toUpperCase()}" needs ${RULES.minWordLength} letters or more.`;
      case REJECT.WRONG_LETTER:
        return `"${word.toUpperCase()}" starts with ${word[0].toUpperCase()} — the chain needs ${need}.`;
      case REJECT.BURNT_LETTER: {
        const burnt = [...word].find((ch) => this.charges[ch.charCodeAt(0) - 97] === 0);
        return `"${word.toUpperCase()}" holds ${burnt.toUpperCase()} — that letter is BURNT OUT and dead.`;
      }
      case REJECT.ALREADY_PLAYED:
        return `"${word.toUpperCase()}" is already in the chain.`;
      case REJECT.NOT_A_WORD:
        return `"${word.toUpperCase()}" is not in the word list.`;
      default:
        return 'That word cannot be played.';
    }
  }

  addStrike(reason, message) {
    this.strikes += 1;
    this.streak = 0;
    this.input = '';
    if (this.strikes >= RULES.strikesToLose) {
      this.endGame(reason === REJECT.TIMEOUT ? 'OUT OF TIME — three strikes.' : 'THREE STRIKES — the chain is broken.');
      return;
    }
    this.feedback = {
      kind: 'bad',
      title: `STRIKE ${this.strikes} OF ${RULES.strikesToLose}`,
      lines: [message],
    };
    this.timer = turnSeconds(this.chain.length);
    this.timerLimit = this.timer;
  }

  submitWord(raw) {
    if (this.screen !== SCREENS.PLAY) return null;
    const word = (raw ?? this.input).trim().toLowerCase();
    if (word.length === 0) return null;
    const reason = this.rejectReason(word);
    if (reason) {
      this.addStrike(reason, this.rejectMessage(word, reason));
      return { ok: false, reason };
    }

    // Score first, then burn: the burn is the price of the points.
    const { letters, lengthBonus, base } = this.baseScore(word);
    const mult = streakMultiplier(this.streak);
    const scored = base * mult;

    // The burn: the word's first and last letters each lose one charge
    // (two, when a word starts and ends on the same letter).
    const burnedOut = [];
    for (const ch of [word[0], word[word.length - 1]]) {
      const index = ch.charCodeAt(0) - 97;
      if (this.charges[index] > 0) {
        this.charges[index] -= 1;
        if (this.charges[index] === 0) burnedOut.push(ch);
      }
    }
    const burnoutBonus = burnedOut.length * RULES.burnoutBonus;
    this.lettersBurntOut += burnedOut.length;

    const gained = scored + burnoutBonus;
    this.score += gained;
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    this.wordsPlayed += 1;
    if (gained > this.bestWordScore) {
      this.bestWordScore = gained;
      this.bestWord = word.toUpperCase();
    }
    this.chain.push(word);
    this.used.add(word);
    this.lastBurned = burnedOut;
    this.input = '';

    const lines = [
      `${word.toUpperCase()}  +${gained}  —  letters ${letters} + length ${lengthBonus}${mult > 1 ? `, streak x${mult}` : ''}`,
    ];
    if (burnedOut.length > 0) {
      lines.push(`LAST EMBER +${burnoutBonus} — ${burnedOut.map((c) => c.toUpperCase()).join(', ')} burnt to zero!`);
    }
    lines.push(`Burned: ${word[0].toUpperCase()} + ${word[word.length - 1].toUpperCase()} lose a charge each. Next letter: ${nextLetter(this.chain).toUpperCase()}.`);
    this.feedback = { kind: 'good', title: `${word.toUpperCase()} SCORES ${gained}`, lines };

    // A fresh turn, on a shorter clock as the chain grows.
    this.timer = turnSeconds(this.chain.length);
    this.timerLimit = this.timer;

    // The chain dies when its next letter is already burnt out.
    if (this.charges[nextLetter(this.chain).charCodeAt(0) - 97] === 0) {
      this.endGame(`THE CHAIN IS DEAD — ${nextLetter(this.chain).toUpperCase()} burnt out, and no word can follow.`);
    }
    return { ok: true, word, gained, burnedOut };
  }

  endGame(reason) {
    this.screen = SCREENS.OVER;
    this.overReason = reason;
    this.best = Math.max(this.best, this.score);
    this.feedback = { kind: 'info', title: 'GAME OVER', lines: [reason] };
  }
}
