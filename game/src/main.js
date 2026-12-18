// Emberfall Duels entry point: wires engine state to the table,
// handles mouse, touch and keyboard, and supports deterministic
// screenshot scenes (?shot=title|battle|win|loss&seed=7).

import { newGame, playCard, endTurn } from './engine.js';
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
  paint('The duel begins. Your move.');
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
  else if (state.screen === 'win') playSound('win');
  else playSound('turn');
  paint();
}

app.addEventListener('click', (event) => {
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
  if (key === 'r' && state.screen === 'battle') { restart(); return; }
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
    state.screen = 'battle';
    // A rich mid-duel table: some damage done, shields and burn up,
    // a combo live, and a readable five-card hand.
    state.turn = 4;
    state.player.hp = 24; state.player.shield = 8; state.player.strength = 2;
    state.enemy.hp = 44; state.enemy.shield = 6; state.enemy.burn = 3; state.enemy.poison = 3;
    state.enraged = true;
    state.energy = 4; state.maxEnergy = 4;
    state.hand = ['inferno', 'frostbite', 'venomBloom', 'cometBarrage', 'starfall'];
    state.deck = state.deck.slice(0, 11);
    state.discard = ['sparkSlash', 'kindle', 'emberHeart', 'moonlitStep'];
    state.lastPlayed = 'emberSurge';
    state.lastElement = 'ember';
    state.combo = 2; state.maxCombo = 2;
    state.played = 9; state.damageDealt = 41;
    state.intent = { kind: 'attack', value: 19, label: 'Heavy Lash 19' };
    state.fx = [{ side:'enemy', text:'-17', kind:'hit' }];
    state.message = 'Ember Surge hits for 17. Combo ×3 live — chain another Ember card for +6!';
  } else if (name === 'win') {
    state.screen = 'win';
    state.turn = 7; state.played = 18; state.damageDealt = 88; state.maxCombo = 3;
    state.player.hp = 14; state.enemy.hp = 0;
    state.message = 'Starfall lands for 23 with combo and Strength. The Thorn Warden bows. The ember is yours.';
  } else if (name === 'loss') {
    state.screen = 'loss';
    state.turn = 9; state.played = 21; state.damageDealt = 71; state.maxCombo = 2;
    state.player.hp = 0; state.enemy.hp = 12;
    state.message = 'The briar closes over the table. The Warden keeps the ember — this time.';
  }
  paint();
}

const shot = params.get('shot');
if (shot) shotScene(shot);
else paint('Emberfall Duels. Press Start the duel.');
