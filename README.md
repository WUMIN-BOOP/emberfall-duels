# Emberfall Duels

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/WUMIN-BOOP/emberfall-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/WUMIN-BOOP/emberfall-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original, complete card game that runs offline in a desktop browser
from static files: a three-duel roguelite run. You are the Ember
Duelist; across the table sit the Briar Sprite, the Thorn Knight and
finally the Thorn Warden, each telegraphing its next move as an intent.

## How to play

- Open `game/index.html` in a desktop browser, or serve the folder:
  `node serve.ts` then open the local address it prints.
- Click **Begin the run**. Each turn you have 3 Energy (4 from turn 4)
  and a fresh hand of 5 cards from your 24-card deck (24 unique cards
  across the game, including the draft pool).
- Click a card, tap it, or press keys 1–7 to play it. Press E or
  **End turn** to let the Warden act on its intent. R restarts.
- Four elements — Ember, Tide, Thorn and Star — are told apart by
  colour, shape and painted card art. Chaining the same element
  builds a scaling combo: +2, +4, +6… bonus damage.
- Cards deal damage (including multi-hit comets), raise Shield, draw,
  heal, stack Burn (fades) and Poison (never fades), weaken or freeze
  the Warden, grant Strength, or refund Energy. Read the intent:
  guard the heavy turns, burn through the guard turns.
- Win a duel and you draft 1 of 3 reward cards into your deck and mend
  8 HP; your health and growing deck carry into the next duel
  (Sprite 52 HP → Knight 74 HP → Warden 96 HP). Below half health the
  Warden enrages and hits harder. Clear all three duels before your
  36 HP runs out. Score rewards duels cleared, damage, cards played,
  best combo, remaining HP and speed.

## Layout

- `game/index.html` — the page; loads only files under `game/`.
- `game/styles.css` — the moonlit arena, cards and screens.
- `game/src/art.js` — painted inline-SVG card art, portraits, arena.
- `game/src/cards.js` — card and element definitions, deck recipe.
- `game/src/engine.js` — pure duel rules: turns, intent, resolution.
- `game/src/render.js` — title, battle table, reward draft, win and loss screens.
- `game/src/audio.js` — WebAudio card snaps and flourishes, no files.
- `game/src/main.js` — input wiring and screenshot scenes.
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json` via the vendored
  make.fun library in `vendor/makefun-game.ts` (unchanged from the kit).
- `screenshots/` — 4 real renders: title, mid-duel table, victory,
  defeat.

## Licence

MIT — see `LICENSE`.
