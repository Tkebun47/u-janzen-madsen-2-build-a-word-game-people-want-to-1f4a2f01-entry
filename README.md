# LETTERBURN — The Word Chain That Eats the Alphabet

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Tkebun47/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-entry/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Tkebun47/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-entry/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game built for the
[make.fun Build a Word Game People Want to Play bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
Chain words together — but every word you play burns its first and last
letter, and a letter with no charges left is dead forever.

## The twist

Most word games hand you letters and ask for words. LETTERBURN takes them
away: each of the 26 letters has 5 charges, and every word you play burns
one charge from its first letter and one from its last. Play RIVER and R
burns twice. Burn a letter to zero and no word may hold it again — the
alphabet shrinks under you while the chain keeps demanding its next letter.
Long, rare-letter words score big, but they burn the alphabet faster, and
the last letter you pick chooses both the next letter and the next letter
to burn. Short words preserve the alphabet; long words spend it.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit
http://localhost:8080). No build step, no network requests, no assets — plain
static files plus synthesised WebAudio sound, and a 2,000+ word list built in.

- **Type letters** — or click the alphabet tiles. **ENTER** — burn the word in. **Backspace / Esc** — edit / clear (Esc again pauses).
- **PAUSE / HOW TO / SOUND** — the buttons under the word. **R** — restart after game over.
- Chain rule: each word must start with the last letter of the one before it.
- Score = letter values + length bonus, times your streak (x2 at 4, x3 at 8). Burning a letter to zero pays +10 LAST EMBER.
- 3 strikes end the game: a wrong word, or no word before the clock runs out. The clock shrinks as the chain grows.
- If the chain's next letter is already burnt out, the chain is dead.

## Structure

- `game/src/config.js` — tuning, palette, letter values, rules
- `game/src/words.js` — the built-in 2,000+ word list
- `game/src/engine.js` — the rules: chain, burn, score, strikes, clock
- `game/src/render.js` — canvas drawing: title, play, pause, game over
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesised sounds
- `game/src/shots.js` — deterministic screenshot presets
- `game/src/main.js` — loop and wiring

`main.ts` hands the game in with the vendored make.fun library
(`vendor/makefun-game.ts`, unchanged from the kit).
