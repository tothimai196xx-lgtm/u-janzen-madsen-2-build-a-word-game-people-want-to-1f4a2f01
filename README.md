# WORD SURGEON — cut one letter, keep it a real word

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tothimai196xx-lgtm/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tothimai196xx-lgtm/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete, original word game that runs in desktop Chrome from static
files — no install, no network.

## The twist

Every patient is one long word. Each turn you **cut exactly one letter** out of
it. The cut is legal only when the letters left behind still spell a real
English word. Cut wrong and you lose a life. Save the patient by cutting the
word down to its tiny **core word** (2–3 letters), then move on to the next
patient. Three patients, three lives, 150 seconds.

Example operation: `STARTLING → STARLING → STARING → STRING → STING → SING → SIN → IN`

## Scoring

A good cut scores the cut letter's value (Scrabble-style: J/Q/X/Z pay most)
plus the letters left, multiplied by your streak (streaks of 3+ cuts multiply
points, up to ×3). Saving a patient pays a +50 bonus. A second opinion costs
15 points. A wrong cut costs one life and breaks the streak.

## Controls

- **Click a letter tile** (or press **1–9**) to cut that letter out
- **H** — second opinion: highlights one legal cut (−15 pts)
- **Space / Enter** — start, or play again
- No legal cut left? **Abandon patient** (−1 life) and move on

## Play

Serve `game/` with any static server and open `index.html`:

```
node serve.ts
# open http://localhost:8080
```

`?seed=N` fixes the patient order; `?shot=start|play|end` stages a scene for
screenshots.

## Files

- `game/index.html`, `game/style.css` — page and theme
- `game/src/config.js` — tuning, letter values, palette
- `game/src/wordbank.js` — the embedded English word bank (~3,700 words) and the four patients
- `game/src/surgeon.js` — the pure cut rules: legality, scoring, hints
- `game/src/game.js` — run state: score, lives, timer, streak, history
- `game/src/render.js` — paints state into the DOM
- `game/src/input.js` — keyboard and pointer input
- `game/src/shots.js` — screenshot scenes (real play, autopilot on the real rules)
- `game/src/main.js` — boot, clock, shot mode

## License

MIT — see `LICENSE`.
