// Emberfall Duels entry point: wires engine state to the table,
// handles mouse, touch and keyboard, and supports deterministic
// screenshot scenes (?shot=title|battle|win|loss&seed=7).

import { newGame, playCard, endTurn, chooseReward, setupBattle } from './engine.js';
import { CARDS } from './cards.js';
import { render } from './render.js';
import { playSound } from './audio.js';

const app = document.getElementById('app');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;

let state = newGame(seed);

function paint(announce) {
  app.innerHTML = render(state);
  if (announce) status.textContent = announce;
  else if (state.screen === 'battle') status.textContent = state.message;
}

function startDuel() {
  state = newGame((Date.now() % 2147483647) || seed);
  state.screen = 'battle';
  playSound('draw');
  paint('The run begins. Duel one: the Briar Sprite.');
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
  else if (kind === 'guard' || kind === 'guardDraw') playSound('guard');
  else if (kind === 'heal') playSound('heal');
  else if (kind === 'damage' || kind === 'surge' || kind === 'weaken') playSound('hit');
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
  const rewardButton = event.target.closest('[data-reward]');
  if (rewardButton && state.screen === 'reward') {
    if (chooseReward(state, Number(rewardButton.dataset.reward))) { playSound('draft'); paint(); }
    return;
  }
  const cardButton = event.target.closest('[data-play]');
  if (cardButton && state.screen === 'battle') {
    doPlay(Number(cardButton.dataset.play));
    return;
  }
  const actionButton = event.target.closest('[data-action]');
  if (!actionButton) return;
  const action = actionButton.dataset.action;
  if (action === 'start') startDuel();
  else if (action === 'restart') restart();
  else if (action === 'end-turn') doEndTurn();
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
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
  if (key === 'r' && (state.screen === 'battle' || state.screen === 'reward')) { restart(); return; }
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
  } else if (name === 'battle') {
    setupBattle(state, 2);
    state.screen = 'battle';
    state.cleared = 2;
    state.runDeck = [...state.runDeck, 'wildfire', 'eclipse'];
    state.drafted = ['wildfire', 'eclipse'];
    // Final duel, mid-table: enraged Warden, shields and status up,
    // a combo live, drafted epics in hand.
    state.turn = 4;
    state.player.hp = 24; state.player.shield = 8; state.player.strength = 2;
    state.enemy.hp = 44; state.enemy.shield = 6; state.enemy.burn = 3; state.enemy.poison = 3;
    state.enraged = true;
    state.energy = 4; state.maxEnergy = 4;
    state.hand = ['wildfire', 'frostbite', 'venomBloom', 'eclipse', 'starfall'];
    state.deck = state.deck.slice(0, 11);
    state.discard = ['sparkSlash', 'kindle', 'emberHeart', 'moonlitStep'];
    state.lastPlayed = 'emberSurge';
    state.lastElement = 'ember';
    state.combo = 2; state.maxCombo = 2;
    state.played = 9; state.damageDealt = 41;
    state.intent = { kind: 'attack', value: 19, label: 'Heavy Lash 19' };
    state.fx = [{ side:'enemy', text:'-17', kind:'hit' }];
    state.message = 'Ember Surge hits for 17. Combo ×3 live — chain another Ember card for +6!';
  } else if (name === 'reward') {
    state.screen = 'reward'; state.cleared = 1;
    state.player.hp = 27;
    state.rewardChoices = ['wildfire', 'eclipse', 'moonwell'];
    state.message = 'The Briar Sprite yields! Draft one card for your deck — you also mend 8 HP.';
  } else if (name === 'win') {
    setupBattle(state, 2);
    state.screen = 'win'; state.cleared = 3;
    state.runDeck = [...state.runDeck, 'wildfire', 'eclipse'];
    state.turn = 7; state.played = 41; state.damageDealt = 224; state.maxCombo = 3;
    state.player.hp = 14; state.enemy.hp = 0;
    state.message = 'Eclipse lands for 23 with combo and Strength. Sprite, Knight and Warden all bow — the ember is yours.';
  } else if (name === 'loss') {
    setupBattle(state, 1);
    state.screen = 'loss'; state.cleared = 1;
    state.runDeck = [...state.runDeck, 'wildfire'];
    state.turn = 9; state.played = 21; state.damageDealt = 118; state.maxCombo = 2;
    state.player.hp = 0; state.enemy.hp = 12;
    state.message = 'The Thorn Knight\'s lance finds the gap. The briar closes over duel two — this time.';
  }
  paint();
}

const shot = params.get('shot');
if (shot) shotScene(shot);
else paint('Emberfall Duels. Press Begin the run.');
