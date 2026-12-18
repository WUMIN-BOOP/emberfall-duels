# Emberfall Duels

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/WUMIN-BOOP/emberfall-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/WUMIN-BOOP/emberfall-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original, complete roguelite card game that runs offline in a
desktop browser from static files: **climb the Thorn Tower** — pick a
route on a branching map, fight telegraphed duels, draft cards,
collect relics, spend gold, and take the ember from the Thorn Warden.

## The climb (systems)

- **Branching tower map** (`game/src/map.js`) — 5 floors, 11 nodes:
  battles ⚔, elites ♞, rest shrines ☾, treasure vaults ✦, a
  peddler's shop ◎, and the boss ♜ on the moonlit roof. Route choice
  is risk management: elites and vaults pay, shrines keep you alive.
- **Duels** (`game/src/engine.js`) — 5-card hands, 3–4 Energy,
  readable enemy intent every turn, Burn / Poison / Weaken /
  Strength, and scaling element combos (+2, +4, +6…) across four
  elements told apart by colour, shape and painted card art.
- **Card drafting** (`game/src/rewards.js`) — win a duel, draft 1 of
  3 cards (or skip); shrines let you mend, hone (+1 Strength) or
  study a draft; the peddler sells cards, a relic and mending.
- **Relics** (`game/src/relics.js`) — 10 original passive treasures
  (Ember Charm, Thorn Idol, Ash Crown, Phoenix Feather…) with real
  engine effects, shown in the battle-table icon bar.
- **30 unique cards** (`game/src/cards.js`) — damage, multi-hit,
  guard, draw, heal, Burn, Poison, weaken, freeze, energy, Strength
  and phoenix tricks, each with its own painted SVG scene
  (`game/src/art.js`). No image files, no network, no build step.

## How to play

- Open `game/index.html` in a desktop browser, or serve the folder:
  `node serve.ts` then open the local address it prints.
- Click **Begin the climb**, then click a glowing map node. In duels,
  click/tap a card or press 1–7; E ends the turn; R restarts.
  Map, shrine, vault and shop choices also take number keys.
- HP, deck, relics and gold carry up the tower. Below half health
  the Warden enrages. Score rewards nodes climbed, damage, best
  combo, relics, gold and remaining HP.

## Layout

- `game/index.html` — the page; loads only files under `game/`.
- `game/styles.css` — tower map, arena, cards, relic bar, screens.
- `game/src/map.js` — Thorn Tower graph: nodes, routes, floors.
- `game/src/relics.js` — 10 relics and their passive effects.
- `game/src/rewards.js` — drafts, rest shrines, peddler stock, gold.
- `game/src/cards.js` — 30 cards, four elements, deck recipe.
- `game/src/engine.js` — pure rules: route, turns, intent, relics.
- `game/src/art.js` — painted inline-SVG card art and portraits.
- `game/src/render.js` — title, map, battle, shrine, vault, shop,
  draft, victory and defeat screens.
- `game/src/audio.js` — WebAudio card snaps and flourishes, no files.
- `game/src/main.js` — input wiring and screenshot scenes.
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json` via the vendored
  make.fun library in `vendor/makefun-game.ts` (unchanged from the kit).
- `screenshots/` — 4 real renders: title, boss table with relic bar
  and tower progress, victory, defeat.

## Licence

MIT — see `LICENSE`.
