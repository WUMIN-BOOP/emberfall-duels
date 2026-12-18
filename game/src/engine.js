// Pure duel engine for Emberfall Duels: state, turns, enemy intent and
// card resolution. No DOM here, so the same rules can be play-tested
// headlessly and rendered by render.js.

import { CARDS, DECK_RECIPE } from './cards.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Enemy intent cycle: readable, counterable, and it escalates by round.
export function intentForTurn(turn) {
  const cycle = [
    { kind: 'attack', value: 9, label: 'Thorn Strike 9' },
    { kind: 'guard', value: 10, label: 'Briar Guard +10 Shield' },
    { kind: 'attack', value: 13, label: 'Heavy Lash 13' },
    { kind: 'hex', value: 7, label: 'Ember Hex 7 + Burn' },
    { kind: 'attack', value: 11, label: 'Thorn Strike 11' },
    { kind: 'charge', value: 18, label: 'Charging: Starfall Thorn 18 next' },
    { kind: 'attack', value: 18, label: 'Starfall Thorn 18' },
  ];
  const base = cycle[(turn - 1) % cycle.length];
  const escalation = Math.floor((turn - 1) / cycle.length) * 2;
  if (base.kind === 'attack' || base.kind === 'hex') {
    return { ...base, value: base.value + escalation, label: base.label.replace(/\d+/, String(base.value + escalation)) };
  }
  return { ...base };
}

export function newGame(seed = Date.now() % 2147483647) {
  const rng = makeRng(seed);
  const deck = shuffle(DECK_RECIPE, rng);
  const state = {
    screen: 'title', // title | battle | win | loss
    seed,
    rng,
    turn: 1,
    energy: 3,
    maxEnergy: 3,
    player: { name: 'You, the Ember Duelist', hp: 30, maxHp: 30, shield: 0, burn: 0 },
    enemy: { name: 'The Thorn Warden', hp: 64, maxHp: 64, shield: 0, burn: 0, handSize: 5 },
    deck,
    hand: [],
    discard: [],
    intent: intentForTurn(1),
    weakened: 0,
    lastElement: null,
    combo: 0,
    played: 0,
    damageDealt: 0,
    message: 'The Warden is watching. Play a card, or end your turn.',
    log: [],
    busy: false,
    lastPlayed: null,
  };
  drawCards(state, 5);
  return state;
}

export function drawCards(state, count) {
  for (let i = 0; i < count; i++) {
    if (state.deck.length === 0) {
      if (state.discard.length === 0) return;
      state.deck = shuffle(state.discard, state.rng);
      state.discard = [];
      state.log.push('Discard reshuffled into the deck.');
    }
    if (state.hand.length < 7) state.hand.push(state.deck.pop());
    else state.discard.push(state.deck.pop());
  }
}

function dealDamage(target, amount) {
  const blocked = Math.min(target.shield, amount);
  target.shield -= blocked;
  const through = amount - blocked;
  target.hp = Math.max(0, target.hp - through);
  return { blocked, through };
}

function checkEnd(state) {
  if (state.enemy.hp <= 0) {
    state.screen = 'win';
    state.message = 'The Thorn Warden bows. The ember is yours.';
    return true;
  }
  if (state.player.hp <= 0) {
    state.screen = 'loss';
    state.message = 'The briar closes over the table. The Warden keeps the ember — this time.';
    return true;
  }
  return false;
}

// Play hand[index]. Returns a short event string, or null if illegal.
export function playCard(state, index) {
  if (state.screen !== 'battle' || state.busy) return null;
  const id = state.hand[index];
  if (!id) return null;
  const card = CARDS[id];
  if (card.cost > state.energy) {
    state.message = `Not enough Energy for ${card.name} (cost ${card.cost}).`;
    return 'no-energy';
  }
  state.energy -= card.cost;
  state.hand.splice(index, 1);
  state.discard.push(id);
  state.played += 1;
  state.lastPlayed = id;

  const sameElement = state.lastElement === card.element;
  state.combo = sameElement ? state.combo + 1 : 0;
  const comboBonus = state.combo >= 1 && (card.kind === 'damage' || card.kind === 'surge') ? 2 : 0;

  let event = '';
  if (card.kind === 'damage' || card.kind === 'surge' || card.kind === 'weaken') {
    let amount = card.value + comboBonus;
    if (card.kind === 'surge' && state.lastElement === 'ember') amount += 6;
    const hit = dealDamage(state.enemy, amount);
    state.damageDealt += hit.through;
    event = `${card.name} hits for ${hit.through}${hit.blocked ? ` (${hit.blocked} blocked)` : ''}.`;
    if (card.kind === 'weaken') {
      state.weakened += 3;
      event += ' Warden weakened by 3.';
    }
  } else if (card.kind === 'guard') {
    state.player.shield += card.value;
    event = `${card.name}: +${card.value} Shield.`;
  } else if (card.kind === 'guardDraw') {
    state.player.shield += card.value;
    drawCards(state, 1);
    event = `${card.name}: +${card.value} Shield, draw 1.`;
  } else if (card.kind === 'draw') {
    drawCards(state, card.value);
    event = `${card.name}: draw ${card.value}.`;
  } else if (card.kind === 'heal') {
    const healed = Math.min(card.value, state.player.maxHp - state.player.hp);
    state.player.hp += healed;
    state.player.shield += 4;
    event = `${card.name}: heal ${healed}, +4 Shield.`;
  } else if (card.kind === 'burn') {
    state.enemy.burn += card.value;
    event = `${card.name}: Warden gains ${card.value} Burn.`;
  } else if (card.kind === 'energy') {
    state.energy += 1;
    drawCards(state, 1);
    event = `${card.name}: +1 Energy, draw 1.`;
  }
  if (comboBonus) event += ` Element combo +${comboBonus}!`;
  state.lastElement = card.element;
  state.message = event;
  state.log.push(event);
  checkEnd(state);
  return event;
}

// End the player turn: burn ticks, the Warden acts on its intent,
// then a fresh hand and energy arrive.
export function endTurn(state) {
  if (state.screen !== 'battle' || state.busy) return null;
  const events = [];

  if (state.enemy.burn > 0) {
    const tick = state.enemy.burn;
    const hit = dealDamage(state.enemy, tick);
    state.enemy.burn = Math.max(0, state.enemy.burn - 1);
    events.push(`Burn ticks for ${hit.through} on the Warden.`);
    if (checkEnd(state)) { state.message = events.join(' '); return events; }
  }
  if (state.player.burn > 0) {
    const hit = dealDamage(state.player, state.player.burn);
    state.player.burn = Math.max(0, state.player.burn - 1);
    events.push(`Your Burn ticks for ${hit.through}.`);
    if (checkEnd(state)) { state.message = events.join(' '); return events; }
  }

  const intent = state.intent;
  if (intent.kind === 'attack' || intent.kind === 'hex') {
    const amount = Math.max(0, intent.value - state.weakened);
    const hit = dealDamage(state.player, amount);
    events.push(`Warden: ${intent.label} — you take ${hit.through}${hit.blocked ? ` (${hit.blocked} blocked)` : ''}.`);
    if (intent.kind === 'hex') {
      state.player.burn += 2;
      events.push('You gain 2 Burn.');
    }
  } else if (intent.kind === 'guard') {
    state.enemy.shield += intent.value;
    events.push(`Warden raises Briar Guard: +${intent.value} Shield.`);
  } else if (intent.kind === 'charge') {
    events.push('The Warden charges a Starfall Thorn. Guard up!');
  }
  state.weakened = 0;
  if (checkEnd(state)) { state.message = events.join(' '); return events; }

  state.discard.push(...state.hand);
  state.hand = [];
  state.turn += 1;
  state.maxEnergy = state.turn >= 4 ? 4 : 3;
  state.energy = state.maxEnergy;
  state.player.shield = Math.floor(state.player.shield / 2);
  state.enemy.handSize = 4 + (state.turn % 3);
  state.intent = intentForTurn(state.turn);
  state.lastElement = null;
  state.combo = 0;
  drawCards(state, 5);
  state.message = events.join(' ') || 'A new turn. The Warden waits.';
  state.log.push(...events);
  return events;
}

export function score(state) {
  const base = state.damageDealt * 10 + state.played * 5;
  const winBonus = state.screen === 'win' ? 500 + state.player.hp * 15 : 0;
  const speedBonus = state.screen === 'win' ? Math.max(0, (12 - state.turn) * 25) : 0;
  return base + winBonus + speedBonus;
}
