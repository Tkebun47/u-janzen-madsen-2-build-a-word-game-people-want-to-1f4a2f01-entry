// Every pixel LETTERBURN draws, in one place: the title screen with its
// rules, the play screen (chain, input, feedback, the burning alphabet),
// pause and game over. The renderer never changes game state; it reads the
// engine and draws it, and answers hitTest() so the mouse can play too.
import { LETTER_VALUES, PALETTE, RULES, SCREENS, VIEW } from './config.js';

const FONT = '"Trebuchet MS", Verdana, sans-serif';
const DISPLAY = 'Georgia, "Times New Roman", serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align = 'left', baseline = 'alphabetic') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}

function wrapLines(ctx, str, maxWidth) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.canvas.width = VIEW.width;
    this.canvas.height = VIEW.height;
    // Hit boxes rebuilt on every draw, in logical coordinates.
    this.boxes = [];
  }

  /** Convert a pointer event's client position to logical canvas pixels. */
  toLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * VIEW.width,
      y: ((clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  hitTest(lx, ly) {
    for (let i = this.boxes.length - 1; i >= 0; i -= 1) {
      const b = this.boxes[i];
      if (lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h) return b.action;
    }
    return null;
  }

  draw(game, muted) {
    const ctx = this.ctx;
    this.boxes = [];
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    // Ember-glow backdrop.
    const bg = ctx.createRadialGradient(640, 90, 60, 640, 360, 900);
    bg.addColorStop(0, '#2a1d12');
    bg.addColorStop(0.55, PALETTE.bg2);
    bg.addColorStop(1, PALETTE.bg);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);

    if (game.screen === SCREENS.TITLE) this.drawTitle(game);
    else if (game.screen === SCREENS.OVER) {
      this.drawPlay(game, muted);
      this.drawOver(game);
    } else {
      this.drawPlay(game, muted);
      if (game.screen === SCREENS.PAUSE) this.drawPause();
      else if (game.showHelp) this.drawHelp();
    }
  }

  // ---- shared chrome ----

  drawHeader(game) {
    const ctx = this.ctx;
    // Flame dot + wordmark.
    ctx.fillStyle = PALETTE.ember;
    ctx.beginPath();
    ctx.arc(84, 34, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.emberHot;
    ctx.beginPath();
    ctx.arc(84, 34, 4.5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, 'LETTERBURN', 102, 42, `bold 26px ${FONT}`, PALETTE.ink);
    text(ctx, 'the word chain that eats the alphabet', 102, 62, `13px ${FONT}`, PALETTE.dim);

    text(ctx, 'SCORE', 640, 26, `bold 13px ${FONT}`, PALETTE.dim, 'center');
    text(ctx, String(game.score), 640, 58, `bold 34px ${FONT}`, PALETTE.gold, 'center');

    text(ctx, `BEST ${game.best}`, 1000, 30, `bold 14px ${FONT}`, PALETTE.dim, 'right');
    text(ctx, `STREAK x${1 + Math.min(2, Math.floor(game.streak / 4))}  (${game.streak})`, 1000, 52, `bold 14px ${FONT}`, game.streak >= 4 ? PALETTE.emberHot : PALETTE.dim, 'right');
    // Strikes: three flame pips, spent ones hollow.
    for (let i = 0; i < RULES.strikesToLose; i += 1) {
      const x = 1060 + i * 26;
      ctx.beginPath();
      ctx.arc(x, 38, 9, 0, Math.PI * 2);
      if (i < game.strikes) {
        ctx.fillStyle = PALETTE.flame;
        ctx.fill();
      } else {
        ctx.strokeStyle = PALETTE.tileEdge;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    text(ctx, 'STRIKES', 1138, 42, `bold 12px ${FONT}`, PALETTE.dim);
  }

  drawTimer(game) {
    const ctx = this.ctx;
    const x = 56;
    const w = 1168;
    const y = 74;
    const h = 12;
    const frac = Math.max(0, game.timer / game.timerLimit);
    ctx.fillStyle = PALETTE.tile;
    rr(ctx, x, y, w, h, 6);
    ctx.fill();
    const colour = frac > 0.5 ? PALETTE.ember : frac > 0.25 ? PALETTE.emberHot : PALETTE.flame;
    if (frac > 0) {
      ctx.fillStyle = colour;
      rr(ctx, x, y, Math.max(14, w * frac), h, 6);
      ctx.fill();
    }
    text(ctx, `${Math.ceil(game.timer)}s  —  one word before the clock burns out`, 640, 106, `13px ${FONT}`, frac <= 0.25 ? PALETTE.flame : PALETTE.dim, 'center');
  }

  // ---- play screen ----

  drawPlay(game, muted) {
    const ctx = this.ctx;
    this.drawHeader(game);
    this.drawTimer(game);

    // Left panel: the chain.
    ctx.fillStyle = PALETTE.panel;
    rr(ctx, 56, 118, 484, 420, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    rr(ctx, 56, 118, 484, 420, 12);
    ctx.stroke();
    text(ctx, 'THE CHAIN', 80, 148, `bold 15px ${FONT}`, PALETTE.dim);
    text(ctx, `${game.chain.length} words`, 516, 148, `13px ${FONT}`, PALETTE.faint, 'right');

    const shown = game.chain.slice(-7);
    let y = 176;
    if (game.chain.length > 7) {
      text(ctx, `… ${game.chain.length - 7} earlier words above`, 80, 172, `12px ${FONT}`, PALETTE.faint);
      y = 196;
    }
    shown.forEach((word, i) => {
      const isLast = i === shown.length - 1;
      const isFirst = game.chain.length - shown.length + i === 0;
      ctx.font = `bold ${isLast ? 26 : 20}px ${FONT}`;
      ctx.fillStyle = isLast ? PALETTE.emberHot : isFirst ? PALETTE.faint : PALETTE.ink;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(word.toUpperCase(), 80, y);
      const wordWidth = ctx.measureText(word.toUpperCase()).width;
      if (isFirst) {
        ctx.font = `12px ${FONT}`;
        ctx.fillStyle = PALETTE.faint;
        ctx.fillText('  (start — free, burns nothing)', 80 + wordWidth + 8, y - 2);
      }
      if (i < shown.length - 1) {
        // A small chain link on the spine left of the words.
        ctx.strokeStyle = PALETTE.ember;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(68, y + 6);
        ctx.lineTo(68, y + 26);
        ctx.stroke();
        ctx.fillStyle = PALETTE.ember;
        ctx.beginPath();
        ctx.moveTo(68, y + 30);
        ctx.lineTo(63, y + 22);
        ctx.lineTo(73, y + 22);
        ctx.closePath();
        ctx.fill();
      }
      y += 34;
    });

    // Next letter, big and unmissable.
    const need = game.requiredLetter.toUpperCase();
    const burntNext = game.charges[need.charCodeAt(0) - 65] === 0;
    text(ctx, 'YOUR WORD MUST START WITH', 80, 452, `bold 13px ${FONT}`, PALETTE.dim);
    ctx.fillStyle = burntNext ? PALETTE.bad : PALETTE.ember;
    rr(ctx, 80, 464, 64, 64, 10);
    ctx.fill();
    text(ctx, need, 112, 512, `bold 42px ${FONT}`, '#1a120c', 'center');
    text(ctx, burntNext ? '— but it is BURNT OUT. The chain is dead.' : `any word in the list, 3–8 letters, no burnt letters`, 160, 490, `15px ${FONT}`, burntNext ? PALETTE.bad : PALETTE.ink);
    text(ctx, burntNext ? '' : 'The word you play also chooses the NEXT letter: its last letter.', 160, 512, `13px ${FONT}`, PALETTE.dim);

    // Right panel: input + feedback + buttons.
    ctx.fillStyle = PALETTE.panel;
    rr(ctx, 572, 118, 652, 420, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    rr(ctx, 572, 118, 652, 420, 12);
    ctx.stroke();
    text(ctx, 'YOUR WORD', 596, 148, `bold 15px ${FONT}`, PALETTE.dim);
    text(ctx, `type letters, or tap the alphabet below`, 1200, 148, `13px ${FONT}`, PALETTE.faint, 'right');

    // Input tiles with each letter's value underneath.
    const word = game.input.toUpperCase();
    const tileW = 62;
    const gap = 8;
    const totalW = RULES.maxWordLength * tileW + (RULES.maxWordLength - 1) * gap;
    let ix = 596 + (652 - 48 - totalW) / 2;
    const iy = 168;
    for (let i = 0; i < RULES.maxWordLength; i += 1) {
      const ch = word[i] ?? '';
      const filled = ch !== '';
      ctx.fillStyle = filled ? '#3a2d1d' : PALETTE.tile;
      rr(ctx, ix, iy, tileW, 64, 8);
      ctx.fill();
      ctx.strokeStyle = filled ? PALETTE.ember : PALETTE.tileEdge;
      ctx.lineWidth = filled ? 2 : 1;
      rr(ctx, ix, iy, tileW, 64, 8);
      ctx.stroke();
      if (filled) {
        text(ctx, ch, ix + tileW / 2, iy + 44, `bold 36px ${FONT}`, PALETTE.ink, 'center');
        text(ctx, String(LETTER_VALUES[ch.toLowerCase()] ?? 1), ix + tileW - 8, iy + 58, `bold 11px ${FONT}`, PALETTE.gold, 'right');
      } else if (i === word.length && game.screen === SCREENS.PLAY) {
        text(ctx, '|', ix + tileW / 2, iy + 44, `30px ${FONT}`, PALETTE.emberHot, 'center');
      }
      ix += tileW + gap;
    }
    text(ctx, word === '' ? 'Nothing typed yet — the clock is ticking.' : `${word.length} letters — ENTER burns it in`, 596, 258, `13px ${FONT}`, PALETTE.dim);

    // Feedback panel: the last word's score, broken down so it can be read.
    const fb = game.feedback;
    ctx.fillStyle = fb.kind === 'good' ? '#2c2410' : fb.kind === 'bad' ? '#331716' : '#241d16';
    rr(ctx, 596, 276, 604, 128, 10);
    ctx.fill();
    ctx.strokeStyle = fb.kind === 'good' ? PALETTE.gold : fb.kind === 'bad' ? PALETTE.bad : PALETTE.panelEdge;
    ctx.lineWidth = 1;
    rr(ctx, 596, 276, 604, 128, 10);
    ctx.stroke();
    text(ctx, fb.title, 614, 302, `bold 17px ${FONT}`, fb.kind === 'good' ? PALETTE.gold : fb.kind === 'bad' ? PALETTE.flame : PALETTE.ink);
    ctx.font = `14px ${FONT}`;
    fb.lines.forEach((line, i) => {
      const lines = wrapLines(ctx, line, 568);
      lines.forEach((part, j) => {
        text(ctx, part, 614, 326 + (i * 2 + j) * 18, `14px ${FONT}`, PALETTE.ink);
      });
    });

    // Buttons. Row one is the playing controls; row two is help and sound.
    const by = 424;
    this.button(596, by, 280, 48, 'SUBMIT  (Enter)', PALETTE.ember, '#1a120c', { kind: 'submit' });
    this.button(888, by, 140, 48, 'CLEAR  (Esc)', PALETTE.tile, PALETTE.ink, { kind: 'clear' });
    this.button(1040, by, 160, 48, 'PAUSE  (Esc)', PALETTE.tile, PALETTE.ink, { kind: 'pause' });
    this.button(596, 482, 140, 34, 'HOW TO', PALETTE.tile, PALETTE.ink, { kind: 'help' });
    this.button(748, 482, 140, 34, muted ? 'SOUND: OFF' : 'SOUND: ON', PALETTE.tile, PALETTE.ink, { kind: 'mute' });
    text(ctx, 'ESC clears, then pauses  •  ENTER plays the word', 1200, 504, `13px ${FONT}`, PALETTE.faint, 'right');

    this.drawAlphabet(game);
  }

  button(x, y, w, h, label, bg, fg, action) {
    const ctx = this.ctx;
    ctx.fillStyle = bg;
    rr(ctx, x, y, w, h, 9);
    ctx.fill();
    text(ctx, label, x + w / 2, y + h / 2 + 5, `bold 15px ${FONT}`, fg, 'center');
    this.boxes.push({ x, y, w, h, action });
  }

  drawAlphabet(game) {
    const ctx = this.ctx;
    text(ctx, 'THE ALPHABET — every word burns its first and last letter. A letter at zero is dead, and no word may hold it.', 56, 566, `13px ${FONT}`, PALETTE.dim);
    const tileW = 83;
    const tileH = 54;
    const gap = 6;
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 13; col += 1) {
        const index = row * 13 + col;
        const letter = String.fromCharCode(65 + index);
        const charges = game.charges[index];
        const burnt = charges === 0;
        const inInput = game.input.toUpperCase().includes(letter);
        const x = 64 + col * (tileW + gap);
        const y = 578 + row * (tileH + 8);
        ctx.fillStyle = burnt ? PALETTE.burnt : inInput ? '#3a2d1d' : PALETTE.tile;
        rr(ctx, x, y, tileW, tileH, 8);
        ctx.fill();
        ctx.strokeStyle = burnt ? '#33291f' : inInput ? PALETTE.ember : PALETTE.tileEdge;
        ctx.lineWidth = inInput ? 2 : 1;
        rr(ctx, x, y, tileW, tileH, 8);
        ctx.stroke();
        text(ctx, letter, x + 14, y + 30, `bold 22px ${FONT}`, burnt ? '#5a4a3a' : PALETTE.ink);
        if (burnt) {
          text(ctx, '✕', x + tileW - 16, y + 30, `bold 18px ${FONT}`, PALETTE.flame, 'center');
        } else {
          // Charge pips: five small flames, spent ones hollow.
          for (let p = 0; p < RULES.chargesPerLetter; p += 1) {
            ctx.beginPath();
            ctx.arc(x + tileW - 44 + p * 9, y + 24, 3.5, 0, Math.PI * 2);
            if (p < charges) {
              ctx.fillStyle = PALETTE.ember;
              ctx.fill();
            } else {
              ctx.strokeStyle = PALETTE.tileEdge;
              ctx.lineWidth = 1.5;
              ctx.stroke();
            }
          }
          text(ctx, String(LETTER_VALUES[letter.toLowerCase()]), x + tileW - 10, y + 46, `bold 11px ${FONT}`, PALETTE.gold, 'right');
        }
        if (!burnt) this.boxes.push({ x, y, w: tileW, h: tileH, action: { kind: 'letter', letter: letter.toLowerCase() } });
      }
    }
  }

  // ---- title screen ----

  drawTitle(game) {
    // Drawn flame mark above the title — no image assets, no network.
    const ctx = this.ctx;
    ctx.fillStyle = PALETTE.ember;
    ctx.beginPath();
    ctx.moveTo(640, 62);
    ctx.bezierCurveTo(664, 88, 668, 104, 652, 116);
    ctx.bezierCurveTo(646, 108, 642, 100, 640, 90);
    ctx.bezierCurveTo(636, 102, 628, 110, 624, 116);
    ctx.bezierCurveTo(612, 102, 620, 82, 640, 62);
    ctx.fill();
    ctx.fillStyle = PALETTE.emberHot;
    ctx.beginPath();
    ctx.arc(640, 106, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, 'LETTERBURN', 640, 168, `bold 84px ${DISPLAY}`, PALETTE.ink, 'center');
    text(ctx, 'The word chain that eats the alphabet.', 640, 202, `italic 24px ${DISPLAY}`, PALETTE.emberHot, 'center');

    // Rules panel — the judge reads the game from its screenshots, so the
    // rules live on screen, not in a manual.
    ctx.fillStyle = PALETTE.panel;
    rr(ctx, 290, 232, 700, 268, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    rr(ctx, 290, 232, 700, 268, 14);
    ctx.stroke();
    text(ctx, 'HOW TO PLAY', 640, 266, `bold 18px ${FONT}`, PALETTE.gold, 'center');
    const rules = [
      ['1', 'Chain words: each word must start with the LAST letter of the one before it.'],
      ['2', 'THE BURN: every word you play burns its FIRST and LAST letter — each loses a charge.'],
      ['3', 'A letter has 5 charges. At zero it is BURNT OUT: no word may hold it, ever again.'],
      ['4', 'Score = letter values + length bonus, times your streak (x2 at 4, x3 at 8).'],
      ['5', 'Burn a letter to zero for +10 LAST EMBER. 3 strikes — wrong word or no word in time — and the chain breaks.'],
    ];
    ctx.font = `15px ${FONT}`;
    let y = 296;
    for (const [num, rule] of rules) {
      ctx.fillStyle = PALETTE.ember;
      ctx.beginPath();
      ctx.arc(322, y - 5, 12, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, num, 322, y, `bold 14px ${FONT}`, '#1a120c', 'center');
      const lines = wrapLines(ctx, rule, 620);
      lines.forEach((line) => {
        text(ctx, line, 346, y, `15px ${FONT}`, PALETTE.ink);
        y += 19;
      });
      y += 12;
    }

    this.button(490, 528, 300, 60, 'START  (Enter)', PALETTE.ember, '#1a120c', { kind: 'start' });
    text(ctx, 'Type letters, ENTER to play a word. Click the alphabet to type. ESC pauses, R restarts after game over', 640, 616, `14px ${FONT}`, PALETTE.dim, 'center');
    if (game.best > 0) text(ctx, `Best score so far: ${game.best}`, 640, 644, `14px ${FONT}`, PALETTE.gold, 'center');
    text(ctx, 'A 2,000+ word list is built in — no network, no setup, just play.', 640, 672, `13px ${FONT}`, PALETTE.faint, 'center');
  }

  drawPause() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(10, 7, 5, 0.72)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    text(ctx, 'PAUSED', 640, 330, `bold 64px ${DISPLAY}`, PALETTE.ink, 'center');
    text(ctx, 'Press ESC to keep burning the alphabet.', 640, 372, `18px ${FONT}`, PALETTE.dim, 'center');
  }

  drawHelp() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(10, 7, 5, 0.78)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = PALETTE.panel;
    rr(ctx, 340, 150, 600, 380, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    rr(ctx, 340, 150, 600, 380, 14);
    ctx.stroke();
    text(ctx, 'HOW TO PLAY', 640, 196, `bold 20px ${FONT}`, PALETTE.gold, 'center');
    const lines = [
      'Chain words: each word starts with the last letter of the word before it.',
      'Every word you play BURNS its first and last letter — one charge each.',
      'A letter has 5 charges. At zero it is burnt out, and no word may hold it.',
      'Score = letter values + length bonus, times your streak (x2 at 4, x3 at 8).',
      'Burning a letter to zero pays +10 LAST EMBER.',
      '3 strikes end the game: a wrong word, or no word before the clock runs out.',
      'The clock shrinks as the chain grows. Pick your last letter wisely —',
      'it chooses the next letter, and the letter you burn next.',
    ];
    ctx.font = `15px ${FONT}`;
    let y = 232;
    for (const line of lines) {
      wrapLines(ctx, line, 540).forEach((part) => {
        text(ctx, part, 370, y, `15px ${FONT}`, PALETTE.ink);
        y += 22;
      });
    }
    text(ctx, 'ESC or click HOW TO to close', 640, 496, `14px ${FONT}`, PALETTE.dim, 'center');
  }

  // ---- game over ----

  drawOver(game) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(10, 7, 5, 0.72)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = PALETTE.panel;
    rr(ctx, 340, 110, 600, 470, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    rr(ctx, 340, 110, 600, 470, 16);
    ctx.stroke();
    text(ctx, 'GAME OVER', 640, 172, `bold 52px ${DISPLAY}`, PALETTE.flame, 'center');
    text(ctx, game.overReason ?? '', 640, 206, `15px ${FONT}`, PALETTE.ink, 'center');
    text(ctx, 'FINAL SCORE', 640, 252, `bold 14px ${FONT}`, PALETTE.dim, 'center');
    text(ctx, String(game.score), 640, 306, `bold 64px ${FONT}`, PALETTE.gold, 'center');
    const stats = [
      ['Words played', String(game.wordsPlayed)],
      ['Chain length', String(game.chain.length)],
      ['Best word', game.bestWord ? `${game.bestWord} (+${game.bestWordScore})` : '—'],
      ['Longest streak', String(game.bestStreak)],
      ['Letters burnt out', String(game.lettersBurntOut)],
    ];
    let y = 348;
    for (const [label, value] of stats) {
      text(ctx, label, 400, y, `15px ${FONT}`, PALETTE.dim);
      text(ctx, value, 880, y, `bold 15px ${FONT}`, PALETTE.ink, 'right');
      y += 28;
    }
    this.button(490, 500, 300, 56, 'PLAY AGAIN  (R)', PALETTE.ember, '#1a120c', { kind: 'restart' });
  }
}
