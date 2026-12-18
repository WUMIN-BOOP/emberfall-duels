# Emberfall Duels

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/WUMIN-BOOP/emberfall-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/WUMIN-BOOP/emberfall-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

**One run, one ember:** a complete roguelite card game in static
files — read each warden's telegraphed intent, chain elements, exploit
its weakness, and guard the turn that matters.

**Core loop:** choose your route up the tower → duel against shown
intent (Perfect Guard / Charge Interrupt) → draft, forge, fuse and thin
your deck, collect relics and boons → survive every warden's phase two
and the Thorn Warden boss. 72 cards · 12 wardens · 24 relics ·
20 boons · 6 fusions · 7 floors, 22 nodes.

An original, complete roguelite card game that runs offline in a
desktop browser from static files: **climb the Thorn Tower** — pick a
difficulty, a Briar Rank (I–V) or the daily seeded climb, choose a
route on a branching map, fight telegraphed duels against twelve
different wardens (each weak to one element), draft / forge / fuse /
thin your deck, collect 24 relics, draft 20 boons, gamble at
whispering doors, fill the codex, unlock 20 achievements, and take
the ember from the Thorn Warden.

## The climb (systems)

- **Three difficulties, six Briar Ranks, one daily seed** — Story /
  Standard / Nightmare scale foe HP and power (score ×0.8 / ×1 / ×1.5);
  **Briar Ranks I–V** (`game/src/ascension.js`) toughen foes further
  (+6–30% HP, +power, leaner starting gold) for a score multiplier up
  to ×1.8; the **daily seeded climb** (`game/src/daily.js`) gives
  everyone the same seed each calendar day plus one rotating modifier
  (Ember Dawn, Moonlit Purse, Thorn Harvest, Starfall Gift, Glass
  Tower, Tide Blessing).
- **Branching tower map** (`game/src/map.js`) — 7 floors, 22 nodes:
  battles ⚔, elites ♞, rest shrines ☾, treasure vaults ✦, a
  peddler's shop ◎, a whispering-door event ?, and the boss ♜ on the
  moonlit roof. Route choice is risk management: elites and vaults
  pay, shrines keep you alive.
- **Twelve wardens, twelve fights, twelve weaknesses** (`game/src/engine.js`,
  `game/src/weakness.js`) — the Briar Sprite, Ash Acolyte (summons
  imps), Briar Revenant, Thorn Knight, Hex Weaver (curses away your
  Energy), Mirror Duelist (three-hit flurries), the Star Oracle (star
  curses, Falling Star), the Moon Serpent (coil flurries, moon drain),
  the Ember Gargoyle (stone guard, Ember Novas), the Ember Chimera
  (triple bite, Ember breath), the Moon Wraith (moon curses, tide
  drain) and the Thorn Warden,
  whose phase two adds Thorn Novas that shatter half your Shield.
  Every warden is **weak to one element**: damaging cards of that
  element deal bonus damage — **+6 on the first weakness hit each
  turn**, +2 after (more with the Solar Sigil relic or Boon of
  Radiance), shown on the battle table and in the codex. **Every
  foe enters phase two below half HP** (enraged, +1 power).
- **Duels that reward reading intent** — 5-card hands, 3–4 Energy,
  readable enemy intent every turn, Burn / Poison / Weaken / Curse /
  Strength, damage floaters, hit-shake, scaling element combos
  (+2, +4, +6…) and a contextual **hint bar**. **Shield expires at
  turn end**, so guard on the intent turn: fully blocking earns
  **Perfect Guard** (+1 Energy next turn), taking a heavy unblocked
  hit leaves you **Exposed** (foe +1 power), and dealing 15+ damage
  while a foe charges **Interrupts** its heavy strike (halved).
  Every run ends with an **S / A / B / C grade** (`game/src/grade.js`)
  from score, HP left and skill play. Headless balance sim (400 full
  Standard climbs per strategy): intent-reading greedy play wins ~73%,
  random play ~3%, idle 0% — reading intent is the game.
- **72 unique cards** (`game/src/cards.js`) — a 24-card starting deck,
  a 54-card draft pool and 6 legendary **fusion cards**: damage,
  multi-hit, guard, draw, heal, Burn, Poison, weaken, freeze, energy,
  Strength, phoenix tricks and six mechanics — **Echo** (repeat your
  last card), **Exhaust** (huge, then gone for the duel), **Retain**
  (keep your hand), **Shield Strike** (Shield becomes damage),
  **Spectrum** (+3 per element type played this turn) and
  **discard-to-draw**. Every card has its own painted SVG scene
  (`game/src/art.js`). No image files, no network, no build step.
- **Card fusion** (`game/src/fusion.js`) — at a rest shrine, fuse two
  recipe cards into one legend obtainable no other way: Wildfire
  Crown + Eclipse → **Umbral Crown**, Moonwell + Thorn Crown →
  **Verdant Moon**, Ember Heart + Phoenix Grace → **Phoenix Heart**,
  Aegis Wave + Thorn Aegis → **Twin Aegis**, Prism Fall +
  Constellation → **Spectrum Crown**, Seed of Ruin + Supernova →
  **Worldseed**. Ingredients are consumed; the Star Anvil relic makes
  fused cards arrive forge-upgraded.
- **Build your deck mid-run** (`game/src/rewards.js`) — draft 1 of 3
  after duels (or skip); shrines mend, hone (+1 Strength), study a
  draft, **forge-upgrade** a card permanently (+3 value) or **fuse**
  a recipe pair; the
  peddler sells cards, a relic, mending and **card removal**;
  whispering-door **events** trade blood, gold or HP for relics,
  drafts and strength.
- **Relics, boons, codex & achievements** (`game/src/relics.js`,
  `game/src/boons.js`, `game/src/codex.js`) — 24 original passive
  treasures (Ember Charm, Thorn Idol, Ash Crown, Phoenix Feather,
  Glacier Heart, Venom Vial, Comet Quill, Solar Sigil, Moon Dial,
  Tide Hourglass, Star Anvil…) with real engine effects in the
  battle-table icon bar; a **boon draft** (1 of 3 from 20 moonlit
  blessings) after every card draft; a **codex** collection screen
  (C) tracking 72 cards / 12 wardens (with weaknesses) / 24 relics /
  20 boons; plus 20 run achievements (first blood, ×4 combo, elite
  slayer, flawless duel, fusion smith, weak point, daily ember, briar
  ascendant…) worth +120 score each.

## How to play

- Open `game/index.html` in a desktop browser, or serve the folder:
  `node serve.ts` then open the local address it prints.
- Pick a difficulty and Briar Rank, click **Begin the climb** — or
  take the **daily seeded climb** — then click a glowing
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
- `game/src/map.js` — Thorn Tower graph: 7 floors, 22 nodes, routes.
- `game/src/relics.js` — 24 relics and their passive effects.
- `game/src/boons.js` — 20 draftable boon blessings.
- `game/src/codex.js` — collection progress: cards, wardens, relics, boons.
- `game/src/ascension.js` — Briar Rank ladder I–V: foe scaling, score.
- `game/src/daily.js` — daily seeded climb: date seed + rotating modifier.
- `game/src/weakness.js` — each warden's elemental weakness and bonus.
- `game/src/fusion.js` — 6 shrine fusion recipes and legendary results.
- `game/src/rewards.js` — drafts, shrines, peddler stock, events, gold.
- `game/src/cards.js` — 72 cards, four elements, deck recipe.
- `game/src/engine.js` — pure rules: difficulty, ranks, daily seed,
  route, turns, foe intent cycles, weaknesses, card mechanics, forge,
  fusion, events, achievements.
- `game/src/art.js` — painted inline-SVG card art and foe portraits.
- `game/src/render.js` — title, map, battle, shrine, vault, shop,
  event, forge, removal, draft, boon, victory/defeat screens and overlays.
- `game/src/audio.js` — WebAudio card snaps, flourishes and an
  optional synthesized music loop, no files.
- `game/src/main.js` — input wiring and screenshot scenes.
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json` via the vendored
  make.fun library in `vendor/makefun-game.ts` (unchanged from the kit).
- `screenshots/` — 4 real renders: title with feature badges,
  difficulty / Briar Rank / daily-seed select and fusion legends,
  Nightmare Rank V boss table with weakness pill and fusion cards in
  hand, victory with achievements, defeat.

## Licence

MIT — see `LICENSE`.
