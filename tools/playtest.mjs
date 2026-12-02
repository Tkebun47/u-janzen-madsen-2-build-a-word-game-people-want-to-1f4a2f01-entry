// Local play-test + screenshot tool for LETTERBURN.
// Serves game/ with serve.ts on :8080, drives it in headless Chromium via
// playwright-core, plays a real game (real keys: type words, Enter, strikes,
// game over, restart), then takes the four deterministic screenshots from
// shots.json.
//
// Usage: node tools/playtest.mjs [--shots-only]
// playwright-core lives in ~/workspace/makefun/shot-tool/node_modules.
import { createRequire } from 'node:module';
const require = createRequire('/home/hatch/workspace/makefun/shot-tool/package.json');
const { chromium } = require('playwright-core');
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { spawn } from 'node:child_process';

const ROOT = new URL('..', import.meta.url).pathname;
const shots = JSON.parse(readFileSync(`${ROOT}/shots.json`, 'utf8'));
const shotsOnly = process.argv.includes('--shots-only');
const exe = process.env.CHROME_PATH
  ?? '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';

const failures = [];
function check(name, ok, detail) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
  if (!ok) failures.push(name);
}

const server = spawn('node', ['serve.ts', '--port', '8080'], { cwd: ROOT, stdio: 'pipe' });
await new Promise((resolve) => setTimeout(resolve, 1200));

const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push('console: ' + msg.text()); });
  page.on('pageerror', (err) => errors.push('pageerror: ' + err.message));

  if (!shotsOnly) {
    await page.goto('http://localhost:8080/', { waitUntil: 'load' });
    await page.waitForTimeout(900);
    let state = await page.evaluate(() => {
      const g = window.__letterburn.game;
      return { screen: g.screen, chain: g.chain, required: g.requiredLetter };
    });
    check('title screen shows', state.screen === 'title' && state.chain.length === 1, JSON.stringify(state));

    // Start with Enter, then play a real chain. The opening word is random
    // per load, so read it and pick the first word from its last letter.
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    state = await page.evaluate(() => ({ screen: window.__letterburn.game.screen }));
    check('Enter starts the game', state.screen === 'play', JSON.stringify(state));

    // Play a scripted chain against whatever opening word we got: read the
    // required letter each turn and pick a fresh word for it — never a word
    // already used, never one holding a burnt-out letter.
    const wordsFor = {
      a: ['apple', 'ankle', 'agent'], b: ['brave', 'bread', 'brown'],
      c: ['cloud', 'candy', 'corner'], d: ['dance', 'dirty', 'dinner'],
      e: ['eagle', 'earth', 'elbow'], f: ['flame', 'fruit', 'funny'],
      g: ['grape', 'green', 'glove'], h: ['house', 'happy', 'honey'],
      i: ['image', 'island', 'iron'], j: ['juice', 'jungle', 'jacket'],
      k: ['keeper', 'kitten', 'knife'], l: ['lion', 'lemon', 'local'],
      m: ['music', 'magic', 'market'], n: ['night', 'novel', 'nurse'],
      o: ['ocean', 'orange', 'oven'], p: ['piano', 'paper', 'paint'],
      q: ['queen', 'quick', 'quiet'], r: ['river', 'rally', 'radio'],
      s: ['stone', 'smile', 'sugar'], t: ['tiger', 'table', 'toast'],
      u: ['ultra', 'uncle', 'unit'], v: ['video', 'value', 'visit'],
      w: ['water', 'window', 'winter'], x: ['xenon', 'xerox', 'xray'],
      y: ['youth', 'yellow', 'yoga'], z: ['zebra', 'zero', 'zone'],
    };
    let played = 0;
    for (let turn = 0; turn < 8; turn += 1) {
      const s = await page.evaluate((cands) => {
        const g = window.__letterburn.game;
        const burnt = new Set(g.burntLetters());
        const word = (cands ?? []).find((w) => !g.used.has(w) && ![...w].some((ch) => burnt.has(ch)));
        return { required: g.requiredLetter, score: g.score, chain: g.chain.length, strikes: g.strikes, screen: g.screen, word: word ?? null };
      }, wordsFor[await page.evaluate(() => window.__letterburn.game.requiredLetter)]);
      if (s.screen !== 'play') break;
      if (!s.word) { console.log('  no fresh word for', s.required); break; }
      await page.keyboard.type(s.word, { delay: 25 });
      await page.waitForTimeout(120);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(250);
      const after = await page.evaluate(() => {
        const g = window.__letterburn.game;
        return { score: g.score, chain: g.chain.length, strikes: g.strikes, screen: g.screen, feedback: g.feedback.title };
      });
      check(`turn ${turn + 1}: "${s.word}" scores (chain ${s.chain} -> ${after.chain})`, after.score > s.score && after.chain === s.chain + 1, `${s.score} -> ${after.score}, ${after.feedback}`);
      if (after.score > s.score) played += 1;
      else break;
    }
    check('played at least 4 words', played >= 4, `played ${played}`);

    // The chain can die mid-game (a burnt-out next letter ends it): if it
    // did, that is a legitimate end — verify the stats, restart, keep testing.
    let live = await page.evaluate(() => window.__letterburn.game.screen);
    if (live === 'over') {
      const over = await page.evaluate(() => {
        const g = window.__letterburn.game;
        return { score: g.score, words: g.wordsPlayed, over: g.overReason };
      });
      check('early chain death shows stats', over.score > 0 && over.words >= 4, JSON.stringify(over));
      await page.keyboard.press('r');
      await page.waitForTimeout(300);
      live = await page.evaluate(() => window.__letterburn.game.screen);
      check('R restarts after chain death', live === 'play', `screen ${live}`);
    }

    // A wrong word earns a strike, with readable feedback.
    const before = await page.evaluate(() => {
      const g = window.__letterburn.game;
      return { strikes: g.strikes, required: g.requiredLetter, screen: g.screen };
    });
    if (before.screen === 'play') {
      await page.keyboard.type('zzzz', { delay: 25 });
      await page.keyboard.press('Enter');
      await page.waitForTimeout(250);
      const after = await page.evaluate(() => {
        const g = window.__letterburn.game;
        return { strikes: g.strikes, feedback: g.feedback };
      });
      check('wrong word is a strike with feedback', after.strikes === before.strikes + 1 && after.feedback.kind === 'bad',
        `strikes ${before.strikes} -> ${after.strikes}, "${after.feedback.title}"`);
    }

    // Pause and resume with Escape (letters must keep typing during play,
    // so pause is not a letter key). Input is empty after a strike.
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    state = await page.evaluate(() => ({ screen: window.__letterburn.game.screen }));
    check('Escape pauses', state.screen === 'pause', JSON.stringify(state));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    state = await page.evaluate(() => ({ screen: window.__letterburn.game.screen }));
    check('Escape resumes', state.screen === 'play', JSON.stringify(state));

    // The PAUSE button works by mouse too.
    await page.mouse.click(1120, 448);
    await page.waitForTimeout(200);
    state = await page.evaluate(() => ({ screen: window.__letterburn.game.screen }));
    check('PAUSE button pauses', state.screen === 'pause', JSON.stringify(state));
    await page.mouse.click(1120, 448);
    await page.waitForTimeout(200);
    state = await page.evaluate(() => ({ screen: window.__letterburn.game.screen }));
    check('PAUSE button resumes', state.screen === 'play', JSON.stringify(state));

    // Three strikes end the game: feed wrong words until it is over.
    for (let i = 0; i < 4; i += 1) {
      const s = await page.evaluate(() => {
        const g = window.__letterburn.game;
        return { screen: g.screen, strikes: g.strikes };
      });
      if (s.screen !== 'play') break;
      await page.keyboard.type('zzzz', { delay: 20 });
      await page.keyboard.press('Enter');
      await page.waitForTimeout(250);
    }
    state = await page.evaluate(() => {
      const g = window.__letterburn.game;
      return { screen: g.screen, score: g.score, words: g.wordsPlayed, over: g.overReason };
    });
    check('three strikes reach game over with stats', state.screen === 'over' && state.score > 0 && state.words >= 4,
      JSON.stringify(state));

    // R restarts instantly into a fresh game.
    await page.keyboard.press('r');
    await page.waitForTimeout(300);
    state = await page.evaluate(() => {
      const g = window.__letterburn.game;
      return { screen: g.screen, score: g.score, chain: g.chain.length };
    });
    check('R restarts fresh', state.screen === 'play' && state.score === 0 && state.chain === 1, JSON.stringify(state));

    // Mouse typing: clicking an alphabet tile types its letter.
    await page.mouse.click(420, 667); // the R tile, second alphabet row
    await page.waitForTimeout(200);
    state = await page.evaluate(() => ({ input: window.__letterburn.game.input }));
    check('clicking an alphabet tile types', state.input === 'r', JSON.stringify(state));

    check('zero console/page errors', errors.length === 0, errors.join(' | '));
  }

  // Deterministic screenshots from shots.json.
  for (const shot of shots) {
    await page.goto(`http://localhost:8080/${shot.query}`, { waitUntil: 'load' });
    await page.waitForTimeout(700);
    const path = `${ROOT}/screenshots/${shot.name}`;
    await page.screenshot({ path, type: 'jpeg', quality: 88 });
    const size = statSync(path).size;
    check(`screenshot ${shot.name} <= 256 KiB`, size <= 262144, `${size} bytes`);
  }
} finally {
  await browser.close();
  server.kill();
}

if (failures.length > 0) {
  console.log(`\n${failures.length} FAILURES: ${failures.join(', ')}`);
  process.exit(1);
}
console.log('\nAll checks passed.');
