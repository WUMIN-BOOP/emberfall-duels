# Emberfall Duels

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/WUMIN-BOOP/emberfall-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/WUMIN-BOOP/emberfall-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original, complete roguelite card game that runs offline in a
desktop browser from static files: **climb the Thorn Tower** — pick a
difficulty and a route on a branching map, fight telegraphed duels
against eight different wardens, draft / forge / thin your deck, collect
16 relics, draft 12 boons, gamble at whispering doors, fill the codex,
unlock 10 achievements, and take the
ember from the Thorn Warden.

## The climb (systems)

- **Three difficulties** — Story / Standard / Nightmare on the title
  screen scale foe HP and power, and multiply the final score
  (×0.8 / ×1 / ×1.5).
- **Branching tower map** (`game/src/map.js`) — 7 floors, 19 nodes:
  battles ⚔, elites ♞, rest shrines ☾, treasure vaults ✦, a
  peddler's shop ◎, a whispering-door event ?, and the boss ♜ on the
  moonlit roof. Route choice is risk management: elites and vaults
  pay, shrines keep you alive.
- **Eight wardens, eight fights** (`game/src/engine.js`) — the Briar
  Sprite, Ash Acolyte (summons imps that shield and empower it),
  Briar Revenant, Thorn Knight, Hex Weaver (curses away your Energy),
  Mirror Duelist (three-hit flurries), the Star Oracle (star curses,
  comet flurries, Falling Star) and the Thorn Warden, whose
  phase two adds Thorn Novas that shatter half your Shield.
- **Duels** — 5-card hands, 3–4 Energy, readable enemy intent every
  turn, Burn / Poison / Weaken / Curse / Strength, damage floaters and
  hit-shake animation, and scaling element combos (+2, +4, +6…)
  across four elements told apart by colour, shape and painted art.
- **48 unique cards** (`game/src/cards.js`) — a 24-card starting deck
  plus a 36-card draft pool: damage, multi-hit, guard, draw, heal,
  Burn, Poison, weaken, freeze, energy, Strength, phoenix tricks and
  six v5 mechanics — **Echo** (repeat your last card), **Exhaust**
  (huge, then gone for the duel), **Retain** (keep your hand),
  **Shield Strike** (Shield becomes damage), **Spectrum** (+3 per
  element type played this turn) and **discard-to-draw**. Every card
  has its own painted SVG scene (`game/src/art.js`). No image files,
  no network, no build step.
- **Build your deck mid-run** (`game/src/rewards.js`) — draft 1 of 3
  after duels (or skip); shrines mend, hone (+1 Strength), study a
  draft or **forge-upgrade** a card permanently (+3 value); the
  peddler sells cards, a relic, mending and **card removal**;
  whispering-door **events** trade blood, gold or HP for relics,
  drafts and strength.
- **Relics, boons, codex & achievements** (`game/src/relics.js`,
  `game/src/boons.js`, `game/src/codex.js`) — 16 original passive
  treasures (Ember Charm, Thorn Idol, Ash Crown, Phoenix Feather,
  Glacier Heart, Venom Vial, Comet Quill…) with real engine effects
  in the battle-table icon bar; a **boon draft** (1 of 3 from 12
  moonlit blessings) after every card draft; a **codex** collection
  screen (C) tracking 48 cards / 8 wardens / 16 relics / 12 boons;
  plus 10 run achievements (first blood, ×4 combo, elite slayer,
  flawless duel, moon-blessed…) worth +120 score each.

## How to play

- Open `game/index.html` in a desktop browser, or serve the folder:
  `node serve.ts` then open the local address it prints.
- Pick a difficulty, click **Begin the climb**, then click a glowing
  map node. In duels, click/tap a card or press 1–7; E ends the turn;
  R restarts. Map, shrine, vault, shop and event choices also take
  number keys.
- **D** opens the deck viewer, **C** the codex, **H** the help panel, **A** the
  achievements panel, **M** toggles the synthesized background music
  (off by default), Esc closes panels. The same buttons sit in the
  relic bar.
- HP, deck, upgrades, relics and gold carry up the tower. Below half
  health the Warden enrages into phase two. Score rewards nodes
  climbed, damage, best combo, relics, gold, achievements, remaining
  HP — multiplied by difficulty.

## Layout

- `game/index.html` — the page; loads only files under `game/`.
- `game/styles.css` — tower map, arena, cards, relic bar, screens.
- `game/src/map.js` — Thorn Tower graph: 7 floors, 19 nodes, routes.
- `game/src/relics.js` — 16 relics and their passive effects.
- `game/src/boons.js` — 12 draftable boon blessings.
- `game/src/codex.js` — collection progress: cards, wardens, relics, boons.
- `game/src/rewards.js` — drafts, shrines, peddler stock, events, gold.
- `game/src/cards.js` — 48 cards, four elements, deck recipe.
- `game/src/engine.js` — pure rules: difficulty, route, turns, foe
  intent cycles, card mechanics, forge, events, achievements.
- `game/src/art.js` — painted inline-SVG card art and foe portraits.
- `game/src/render.js` — title, map, battle, shrine, vault, shop,
  event, forge, removal, draft, boon, victory/defeat screens and overlays.
- `game/src/audio.js` — WebAudio card snaps, flourishes and an
  optional synthesized music loop, no files.
- `game/src/main.js` — input wiring and screenshot scenes.
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json` via the vendored
  make.fun library in `vendor/makefun-game.ts` (unchanged from the kit).
- `screenshots/` — 4 real renders: title with feature badges and
  difficulty select, Nightmare boss table with v5 cards in hand,
  victory with achievements, defeat.

## Licence

MIT — see `LICENSE`.
