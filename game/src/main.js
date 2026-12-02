// LETTERBURN's wiring: the loop, the gestures, the sounds, the URL.
// Replays and screenshots are deterministic for a given seed.
import { SCREENS } from './config.js';
import { Game } from './engine.js';
import { Renderer } from './render.js';
import { Sounds } from './audio.js';
import { bindInput } from './input.js';
import { stageShot, shotFromUrl, seedFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = new Game(seedFromUrl());
const render = new Renderer(canvas);
const sounds = new Sounds();

const shot = shotFromUrl();
if (shot) {
  // A screenshot scene: stage it through the real engine and freeze the clock.
  const staged = stageShot(shot, game);
  void staged;
  game.frozen = true;
} else {
  // A fresh game for a human: a random opening word, not the seeded one.
  game.reset((Date.now() % 100000) + 1);
}

let lastWholeSecond = -1;

function announce() {
  status.textContent = `LETTERBURN. Screen: ${game.screen}. Score ${game.score}. Chain: ${game.chain.join(' ')}. Next letter ${game.requiredLetter.toUpperCase()}. ${game.feedback.title}.`;
}

const handlers = {
  // One place routes every key, because letters must type during play while
  // the same keys are controls on screens where nothing is being typed.
  key(key, event) {
    if (key === 'Enter') {
      event.preventDefault();
      handlers.enter();
      return;
    }
    if (key === 'Backspace') {
      event.preventDefault();
      handlers.backspace();
      return;
    }
    if (key === 'Escape') {
      if (game.screen === SCREENS.PLAY) {
        if (game.input !== '') handlers.clear();
        else handlers.pause();
      } else if (game.screen === SCREENS.PAUSE) {
        handlers.pause();
      }
      return;
    }
    if (game.screen === SCREENS.OVER) {
      if (key === 'r' || key === 'R') handlers.restart();
      else if (key === 'm' || key === 'M') handlers.toggleMute();
      return;
    }
    if (game.screen === SCREENS.TITLE) {
      if (key === 'm' || key === 'M') handlers.toggleMute();
      return;
    }
    if (game.screen === SCREENS.PAUSE) {
      if (key === 'm' || key === 'M') handlers.toggleMute();
      return;
    }
    // PLAY: letters always type; nothing else is a key control here.
    if (key.length === 1 && ((key >= 'a' && key <= 'z') || (key >= 'A' && key <= 'Z'))) {
      handlers.type(key.toLowerCase());
    }
  },
  type(letter) {
    if (game.screen !== SCREENS.PLAY || game.showHelp) return;
    sounds.ensure();
    game.typeLetter(letter);
    sounds.key();
    render.draw(game, sounds.muted);
  },
  backspace() {
    if (game.screen !== SCREENS.PLAY) return;
    game.backspace();
    render.draw(game, sounds.muted);
  },
  enter() {
    sounds.ensure();
    if (game.screen === SCREENS.TITLE) {
      game.start();
      announce();
      render.draw(game, sounds.muted);
      return;
    }
    if (game.screen === SCREENS.OVER) {
      game.reset((Date.now() % 100000) + 1);
      game.start();
      announce();
      render.draw(game, sounds.muted);
      return;
    }
    if (game.screen !== SCREENS.PLAY || game.showHelp) return;
    const before = game.screen;
    const result = game.submitWord();
    if (!result) return;
    if (result.ok) sounds.submitGood(result.burnedOut.length > 0);
    else sounds.submitBad();
    if (game.screen === SCREENS.OVER && before !== SCREENS.OVER) sounds.gameOver();
    announce();
    render.draw(game, sounds.muted);
  },
  clear() {
    if (game.screen === SCREENS.PLAY) {
      game.clearInput();
      render.draw(game, sounds.muted);
    }
  },
  pause() {
    if (game.screen === SCREENS.PLAY || game.screen === SCREENS.PAUSE) {
      game.togglePause();
      render.draw(game, sounds.muted);
    }
  },
  restart() {
    if (game.screen === SCREENS.PLAY || game.screen === SCREENS.PAUSE || game.screen === SCREENS.OVER) {
      game.reset((Date.now() % 100000) + 1);
      game.start();
      announce();
      render.draw(game, sounds.muted);
    }
  },
  toggleMute() {
    const muted = sounds.toggleMute();
    render.draw(game, sounds.muted);
    return muted;
  },
  toggleHelp() {
    if (game.screen === SCREENS.PLAY) {
      game.showHelp = !game.showHelp;
      render.draw(game, sounds.muted);
    }
  },
};

bindInput(handlers, (clientX, clientY) => {
  const point = render.toLogical(clientX, clientY);
  return render.hitTest(point.x, point.y);
});

// The clock: requestAnimationFrame drives it; the engine owns the rules.
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (game.screen === SCREENS.PLAY && !game.frozen) {
    const whole = Math.ceil(game.timer);
    game.tick(dt);
    const nextWhole = Math.ceil(game.timer);
    if (nextWhole !== whole && nextWhole <= 5 && nextWhole > 0 && nextWhole !== lastWholeSecond) {
      lastWholeSecond = nextWhole;
      sounds.tick();
    }
    if (game.screen === SCREENS.OVER) sounds.gameOver();
  }
  render.draw(game, sounds.muted);
  requestAnimationFrame(frame);
}

render.draw(game, sounds.muted);
announce();
requestAnimationFrame(frame);

// For the play-test and the screenshot tool: the live game, readable.
window.__letterburn = {
  game,
  get screen() {
    return game.screen;
  },
};
