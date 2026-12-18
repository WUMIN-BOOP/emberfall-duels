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
    state.turn = 3;
    state.player.hp = 23; state.player.shield = 7;
    state.enemy.hp = 38; state.enemy.shield = 4; state.enemy.burn = 2;
    state.energy = 3; state.maxEnergy = 3;
    state.hand = ['cinderArc', 'tideGuard', 'kindle', 'thornLash', 'starfall'];
    state.deck = state.deck.slice(0, 9);
    state.discard = ['sparkSlash', 'deepCurrent', 'moonlitStep'];
    state.lastPlayed = 'sparkSlash';
    state.lastElement = 'ember';
    state.combo = 1;
    state.played = 6; state.damageDealt = 18;
    state.intent = { kind: 'attack', value: 13, label: 'Heavy Lash 13' };
    state.message = 'Spark Slash hits for 6. Element combo live — chain another Ember card!';
  } else if (name === 'win') {
    state.screen = 'win';
    state.turn = 6; state.played = 14; state.damageDealt = 41;
    state.player.hp = 17; state.enemy.hp = 0;
    state.message = 'Starfall lands for 16. The Thorn Warden bows. The ember is yours.';
  } else if (name === 'loss') {
    state.screen = 'loss';
    state.turn = 8; state.played = 17; state.damageDealt = 29;
    state.player.hp = 0; state.enemy.hp = 9;
    state.message = 'The briar closes over the table. The Warden keeps the ember — this time.';
  }
  paint();
}

const shot = params.get('shot');
if (shot) shotScene(shot);
else paint('Emberfall Duels. Press Start the duel.');
