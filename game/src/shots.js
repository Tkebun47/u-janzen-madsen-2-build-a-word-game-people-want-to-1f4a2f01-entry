// The screenshot scenes behind ?shot=start|play|feedback|end. Each one plays
// the REAL rules forward from a fresh game — real submissions through the
// real engine, with the clock frozen — so the frame is what a short game
// really looks like, and the same seed always gives the same frame.
import { SCREENS } from './config.js';

function playWords(game, words) {
  for (const word of words) {
    const result = game.submitWord(word);
    if (!result || !result.ok) throw new Error(`shot script word rejected: ${word}`);
  }
}

/**
 * Set `game` to the named scene and return the screen to show. The clock is
 * frozen in every scene, so the frame never drifts while it is captured.
 */
export function stageShot(name, game) {
  game.frozen = true;
  if (name === 'play') {
    game.start();
    // A mid-game chain: R already burnt out, a dozen letters down to one
    // charge — the alphabet visibly burning, the score already real.
    playWords(game, ['river', 'rally', 'youth', 'house', 'elbow', 'wolf', 'fuel', 'lion', 'night']);
    game.typeLetter('t');
    game.typeLetter('o');
    game.typeLetter('a');
    game.typeLetter('s');
    game.typeLetter('t');
    game.timer = 9.4;
    return { screen: SCREENS.PLAY };
  }
  if (name === 'feedback') {
    game.start();
    // The signature moment, in three words: REMEMBER and RIVER hammer R
    // down to one charge, and RED burns it to zero — LAST EMBER +10, and
    // the chain lives on with D. The feedback panel breaks it all down.
    playWords(game, ['remember', 'river', 'red']);
    game.timer = 14.2;
    return { screen: SCREENS.PLAY };
  }
  if (name === 'end') {
    game.start();
    playWords(game, ['river', 'rally', 'youth', 'house', 'elbow', 'wolf', 'fuel', 'lion', 'night']);
    // Three wrong words in a row: three strikes, game over, stats on screen.
    game.submitWord('tut');
    game.submitWord('tad');
    game.submitWord('tiz');
    return { screen: SCREENS.OVER };
  }
  // Any other name is the title screen: the rules, on screen, up front.
  return { screen: SCREENS.TITLE };
}

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

export function seedFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed'));
  return Number.isFinite(seed) && seed > 0 ? Math.floor(seed) : 1;
}
