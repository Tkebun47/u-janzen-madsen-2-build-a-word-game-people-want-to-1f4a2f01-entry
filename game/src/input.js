// Keyboard and mouse, in one place. During play every letter key types —
// a word game cannot steal its own letters for controls — so pause, mute
// and help live on Escape and on clickable buttons, and R restarts only on
// the game-over screen, where no word is being typed. Input reports what
// the player did; the engine decides what it means.
import { SCREENS } from './config.js';

/**
 * Wire up the page. `handlers` is what the game does with each gesture:
 * key(key, event) routes every key, and the pointer actions below route
 * clicks: type(letter), backspace(), submit(), clear(), start(), pause(),
 * restart(), toggleMute(), toggleHelp(). `hitTest` is answered by the
 * renderer, which owns the hit boxes.
 */
export function bindInput(handlers, hitTest) {
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    handlers.key(event.key, event);
  });

  window.addEventListener('pointerdown', (event) => {
    const action = hitTest(event.clientX, event.clientY);
    if (!action) return;
    if (action.kind === 'letter') handlers.type(action.letter);
    else if (action.kind === 'submit') handlers.enter();
    else if (action.kind === 'clear') handlers.clear();
    else if (action.kind === 'start') handlers.enter();
    else if (action.kind === 'pause') handlers.pause();
    else if (action.kind === 'mute') handlers.toggleMute();
    else if (action.kind === 'help') handlers.toggleHelp();
    else if (action.kind === 'restart') handlers.restart();
  });
}

export { SCREENS };
