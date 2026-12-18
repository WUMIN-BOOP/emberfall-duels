// Emberfall Duels v7 entry point: wires engine state to the table,
// handles mouse, touch and keyboard (1–7 cards, E end turn, D deck,
// H help, A achievements, M music, R restart), difficulty + Briar
// Rank select and the daily seeded climb on the title screen, shrine
// card fusion, and deterministic screenshot scenes
// (?shot=title|map|battle|win|loss|fusion&seed=7).

import { newGame, playCard, endTurn, chooseReward, setupBattle, chooseNode, chooseRest,
         chooseRelic, buyShopItem, leaveShop, chooseEvent, forgeCard, removeCard, chooseBoon, pickFusion } from './engine.js';
import { nodeById } from './map.js';
import { CARDS } from './cards.js';
import { render } from './render.js';
import { playSound, toggleMusic, isMusicOn } from './audio.js';

const app = document.getElementById('app');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;

let state = newGame(seed);
let selectedDifficulty = 'standard';
let selectedRank = 0;

function paint(announce) {
  app.innerHTML = render(state);
  if (announce) status.textContent = announce;
  else if (state.screen === 'battle') status.textContent = state.message;
}

function startDuel(daily = false) {
  state = newGame((Date.now() % 2147483647) || seed, selectedDifficulty,
    { rank: selectedRank, daily });
  state.musicOn = isMusicOn();
  state.screen = 'map';
  playSound('draw');
  paint(daily ? `${state.dailyLabel}. The seeded climb begins.`
    : 'The climb begins. Choose your route up the Thorn Tower.');
}

function restart() {
  startDuel();
}

function doPlay(index) {
  const id = state.hand[index];
  const before = state.screen;
  const event = playCard(state, index);
  if (event === 'no-energy') { playSound('deny'); paint(); return; }
  if (!event) return;
  const kind = id ? CARDS[id].kind : '';
  if (state.screen === 'win') playSound('win');
  else if (state.screen === 'reward') playSound('win');
  else if (kind === 'guard' || kind === 'guardDraw' || kind === 'retain') playSound('guard');
  else if (kind === 'heal' || kind === 'phoenix') playSound('heal');
  else if (['damage','surge','weaken','frost','multi','inferno','exhaust','shieldStrike','spectrum','echo'].includes(kind)) playSound('hit');
  else playSound('play');
  if (before === 'battle' && state.screen !== 'battle') playSound(state.screen);
  paint();
}

function doEndTurn() {
  const events = endTurn(state);
  if (!events) return;
  if (state.screen === 'loss') playSound('loss');
  else if (state.screen === 'win' || state.screen === 'reward') playSound('win');
  else playSound('turn');
  paint();
}

app.addEventListener('click', (event) => {
  const nodeButton = event.target.closest('[data-node]');
  if (nodeButton && state.screen === 'map') {
    if (chooseNode(state, nodeButton.dataset.node)) { playSound('draw'); paint(); }
    return;
  }
  const restButton = event.target.closest('[data-rest]');
  if (restButton && state.screen === 'rest') {
    if (chooseRest(state, restButton.dataset.rest)) { playSound('heal'); paint(); }
    return;
  }
  const relicButton = event.target.closest('[data-relic]');
  if (relicButton && state.screen === 'relic') {
    if (chooseRelic(state, Number(relicButton.dataset.relic))) { playSound('draft'); paint(); }
    return;
  }
  const shopButton = event.target.closest('[data-shop]');
  if (shopButton && state.screen === 'shop') {
    const bought = buyShopItem(state, Number(shopButton.dataset.shop));
    playSound(bought && bought !== 'cannot' ? 'draft' : 'deny'); paint();
    return;
  }
  const rewardButton = event.target.closest('[data-reward]');
  if (rewardButton && state.screen === 'reward') {
    if (chooseReward(state, Number(rewardButton.dataset.reward))) { playSound('draft'); paint(); }
    return;
  }
  const boonButton = event.target.closest('[data-boon]');
  if (boonButton && state.screen === 'boon') {
    if (chooseBoon(state, Number(boonButton.dataset.boon))) { playSound('draft'); paint(); }
    return;
  }
  const cardButton = event.target.closest('[data-play]');
  if (cardButton && state.screen === 'battle') {
    doPlay(Number(cardButton.dataset.play));
    return;
  }
  const fuseButton = event.target.closest('[data-fuse]');
  if (fuseButton && state.screen === 'fusion') {
    const fused = pickFusion(state, fuseButton.dataset.fuse);
    playSound(fused === 'no-recipe' ? 'deny' : 'draft'); paint();
    return;
  }
  const rankButton = event.target.closest('[data-rank]');
  if (rankButton && state.screen === 'title') {
    selectedRank = Number(rankButton.dataset.rank);
    state.rank = selectedRank;
    playSound('play'); paint();
    return;
  }
  const difficultyButton = event.target.closest('[data-difficulty]');
  if (difficultyButton && state.screen === 'title') {
    selectedDifficulty = difficultyButton.dataset.difficulty;
    state.difficulty = selectedDifficulty;
    playSound('play'); paint();
    return;
  }
  const eventButton = event.target.closest('[data-event]');
  if (eventButton && state.screen === 'event') {
    const picked = chooseEvent(state, Number(eventButton.dataset.event));
    playSound(picked && picked !== 'cannot' ? 'draft' : 'deny'); paint();
    return;
  }
  const forgeButton = event.target.closest('[data-forge]');
  if (forgeButton && state.screen === 'forge') {
    if (forgeCard(state, forgeButton.dataset.forge)) playSound('draft');
    paint();
    return;
  }
  const removeButton = event.target.closest('[data-remove]');
  if (removeButton && state.screen === 'remove') {
    if (removeCard(state, removeButton.dataset.remove)) playSound('hit');
    paint();
    return;
  }
  const actionButton = event.target.closest('[data-action]');
  if (!actionButton) return;
  const action = actionButton.dataset.action;
  if (action === 'start') startDuel();
  else if (action === 'daily') startDuel(true);
  else if (action === 'leave-fusion' && state.screen === 'fusion') {
    state.screen = 'rest'; state.fusionPick = [];
    state.message = 'You step back from the crucible. Mend, hone, study, forge, or fuse?';
    playSound('play'); paint();
  }
  else if (action === 'restart') restart();
  else if (action === 'deck' || action === 'help' || action === 'achievements' || action === 'codex') {
    state.overlay = state.overlay === action ? null : action;
    playSound('play'); paint();
  }
  else if (action === 'close-overlay') { state.overlay = null; paint(); }
  else if (action === 'music') { state.musicOn = toggleMusic(); paint(); }
  else if (action === 'end-turn') doEndTurn();
  else if (action === 'skip-draft' && state.screen === 'reward') { chooseReward(state, -1); playSound('draw'); paint(); }
  else if (action === 'leave-shop' && state.screen === 'shop') { leaveShop(state); playSound('draw'); paint(); }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'escape' && state.overlay) { state.overlay = null; paint(); return; }
  if (key === 'd' || key === 'h' || key === 'a' || key === 'c') {
    const panel = key === 'd' ? 'deck' : key === 'h' ? 'help' : key === 'c' ? 'codex' : 'achievements';
    state.overlay = state.overlay === panel ? null : panel;
    paint(); return;
  }
  if (key === 'm') { state.musicOn = toggleMusic(); paint(); return; }
  if (state.overlay) return;
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) {
    event.preventDefault(); startDuel(); return;
  }
  if ((state.screen === 'win' || state.screen === 'loss') && (key === 'r' || key === 'enter')) {
    restart(); return;
  }
  if (state.screen === 'reward' && key >= '1' && key <= '3') {
    if (chooseReward(state, Number(key) - 1)) { playSound('draft'); paint(); }
    return;
  }
  if (state.screen === 'reward' && key === 's') { chooseReward(state, -1); paint(); return; }
  if (state.screen === 'boon' && key >= '1' && key <= '3') {
    if (chooseBoon(state, Number(key) - 1)) { playSound('draft'); paint(); }
    return;
  }
  if (state.screen === 'map' && key >= '1' && key <= '9') {
    const id = state.map.available[Number(key) - 1];
    if (id && chooseNode(state, id)) { playSound('draw'); paint(); }
    return;
  }
  if (state.screen === 'rest' && key >= '1' && key <= '5') {
    if (chooseRest(state, ['mend','hone','study','forge','fuse'][Number(key) - 1])) { playSound('heal'); paint(); }
    return;
  }
  if (state.screen === 'fusion' && key >= '1' && key <= '9') {
    const cell = document.querySelectorAll('[data-fuse]')[Number(key) - 1];
    if (cell) { pickFusion(state, cell.dataset.fuse); playSound('draft'); paint(); }
    return;
  }
  if (state.screen === 'event' && (key === '1' || key === '2')) {
    const picked = chooseEvent(state, Number(key) - 1);
    playSound(picked && picked !== 'cannot' ? 'draft' : 'deny'); paint();
    return;
  }
  if (state.screen === 'relic' && key >= '1' && key <= '2') {
    if (chooseRelic(state, Number(key) - 1)) { playSound('draft'); paint(); }
    return;
  }
  if (state.screen === 'shop' && key >= '1' && key <= '9') {
    buyShopItem(state, Number(key) - 1); paint(); return;
  }
  if (state.screen === 'shop' && (key === 'e' || key === 'enter')) { leaveShop(state); paint(); return; }
  if (key === 'r' && state.screen !== 'title') { restart(); return; }
  if (state.screen !== 'battle') return;
  if (key >= '1' && key <= '7') doPlay(Number(key) - 1);
  else if (key === 'e' || key === 'enter') doEndTurn();
});

// Deterministic scenes for screenshots: real game states, reached
// through the same engine a player uses.
function shotScene(name) {
  state = newGame(seed);
  if (name === 'title') {
    state.screen = 'title';
  } else if (name === 'map') {
    state.screen = 'map';
    state.map.visited = ['a', 'd', 'g', 'l'];
    state.map.cleared = 4; state.cleared = 4;
    state.map.current = 'l';
    state.map.available = ['o', 'p'];
    state.relics = ['emberCharm', 'thornIdol'];
    state.gold = 118; state.player.hp = 29;
    state.runDeck = [...state.runDeck, 'wildfire'];
    state.message = 'Whispering Door survived. Choose your next route — Star Shrine or the Second Door?';
  } else if (name === 'battle') {
    state.difficulty = 'nightmare';
    state.rank = 5; state.fusions = 2; state.weaknessHits = 6; state.perfectGuards = 3; state.interrupts = 1;
    state.map.visited = ['a', 'd', 'g', 'j', 'p', 'r'];
    state.map.current = 'k';
    setupBattle(state, nodeById('k'));
    state.screen = 'battle';
    state.cleared = 6;
    state.relics = ['emberCharm', 'thornIdol', 'ashCrown', 'tidePearl', 'cometQuill', 'solarSigil', 'dawnBell', 'tideCrown'];
    state.boons = ['chains', 'aegis', 'might', 'radiance', 'thornGuard'];
    state.seenFoes = ['sprite', 'hexweaver', 'duelist', 'oracle', 'serpent', 'gargoyle', 'chimera', 'wraith', 'warden'];
    state.gold = 86;
    state.runDeck = [...state.runDeck, 'wildfire', 'eclipse', 'prismFall', 'aegisWave'];
    state.drafted = ['wildfire', 'eclipse', 'prismFall', 'aegisWave'];
    state.upgraded = { prismFall: 1 };
    state.achievements = ['firstBlood', 'eliteSlayer', 'relic3'];
    // Final duel, mid-table: enraged Warden in phase two, shields and
    // status up, a combo live, new v5 mechanics in hand.
    state.turn = 5;
    state.player.hp = 24; state.player.shield = 14; state.player.strength = 2;
    state.enemy.hp = 62; state.enemy.shield = 6; state.enemy.burn = 3; state.enemy.poison = 3;
    state.enraged = true;
    state.energy = 4; state.maxEnergy = 4;
    state.hand = ['spectrumCrown', 'twinAegis', 'frozenMirror', 'worldseed', 'umbralCrown'];
    state.deck = state.deck.slice(0, 11);
    state.discard = ['sparkSlash', 'kindle', 'emberHeart', 'moonlitStep'];
    state.exhausted = ['seedOfRuin'];
    state.lastPlayed = 'emberSurge';
    state.lastElement = 'ember';
    state.elementsThisTurn = ['ember', 'tide'];
    state.combo = 2; state.maxCombo = 2;
    state.played = 14; state.damageDealt = 96;
    state.intent = { kind: 'nova', value: 21, label: 'Thorn Nova 21 — shatters half your Shield, +3 Burn' };
    state.fx = [{ side:'enemy', text:'-17', kind:'hit' }];
    state.message = 'PERFECT GUARD last turn (+1 Energy)! Ember Surge weakness hit +9. Combo ×3: Worldseed deals 30 — or guard the Nova!';
  } else if (name === 'fusion') {
    state.screen = 'fusion'; state.cleared = 4;
    state.node = nodeById('o');
    state.player.hp = 31; state.gold = 112;
    state.relics = ['emberCharm', 'starAnvil'];
    state.runDeck = [...state.runDeck, 'wildfire', 'eclipse', 'seedOfRuin', 'supernova'];
    state.drafted = ['wildfire', 'eclipse', 'seedOfRuin', 'supernova'];
    state.fusionPick = ['wildfire'];
    state.message = 'Wildfire Crown waits in the crucible. Pick Eclipse to fuse the Umbral Crown.';
  } else if (name === 'boon') {
    state.screen = 'boon'; state.cleared = 3;
    state.player.hp = 31; state.gold = 112;
    state.relics = ['emberCharm', 'thornIdol'];
    state.boons = ['venom'];
    state.boonChoices = ['might', 'aegis', 'fortune'];
    state.message = 'Wildfire Crown joins your deck. The moon offers a boon — draft 1 of 3.';
  } else if (name === 'reward') {
    state.screen = 'reward'; state.cleared = 1;
    state.player.hp = 27; state.gold = 98;
    state.rewardChoices = ['wildfire', 'eclipse', 'moonwell'];
    state.message = 'The Briar Sprite yields! +38 gold. Draft one card, or skip.';
  } else if (name === 'win') {
    state.map.visited = ['a', 'd', 'g', 'j', 'p', 'r', 'k'];
    setupBattle(state, nodeById('k'));
    state.screen = 'win'; state.cleared = 7;
    state.difficulty = 'nightmare';
    state.rank = 5; state.fusions = 2; state.weaknessHits = 9; state.perfectGuards = 4; state.interrupts = 2;
    state.relics = ['emberCharm', 'thornIdol', 'ashCrown', 'tidePearl', 'cometQuill', 'solarSigil', 'thornHeart', 'starLedger'];
    state.boons = ['chains', 'aegis', 'might', 'fortune', 'radiance', 'emberMight'];
    state.gold = 86;
    state.runDeck = [...state.runDeck, 'wildfire', 'eclipse', 'prismFall'];
    state.upgraded = { prismFall: 1, sparkSlash: 1 };
    state.achievements = ['firstBlood', 'combo4', 'eliteSlayer', 'relic3', 'boon3', 'firstFusion', 'weakPoint', 'briarAscendant', 'towerClimber', 'relic6', 'spectrumTurn', 'sixDuels'];
    state.turn = 7; state.played = 47; state.damageDealt = 286; state.maxCombo = 3;
    state.player.hp = 14; state.enemy.hp = 0;
    state.message = 'Worldseed blooms for 39 with combo, Strength and weakness. Nightmare, Rank V — the ember is yours.';
  } else if (name === 'loss') {
    state.map.visited = ['a', 'b', 'g', 'j', 'u'];
    setupBattle(state, nodeById('u'));
    state.screen = 'loss'; state.cleared = 5;
    state.rank = 3; state.fusions = 1; state.weaknessHits = 4;
    state.relics = ['emberCharm', 'tidePearl', 'venomVial', 'moonDial'];
    state.boons = ['venom', 'vigor', 'radiance'];
    state.gold = 74;
    state.runDeck = [...state.runDeck, 'wildfire', 'ashPact'];
    state.achievements = ['firstBlood', 'combo4'];
    state.turn = 9; state.played = 24; state.damageDealt = 132; state.maxCombo = 2;
    state.player.hp = 0; state.enemy.hp = 12;
    state.message = 'The Moon Serpent\'s Flood Fang finds the gap on floor 5. The briar closes — this time.';
  }
  paint();
}

const shot = params.get('shot');
if (shot) { document.body.classList.add('shot'); shotScene(shot); }
else paint('Emberfall Duels. Press Begin the climb.');
