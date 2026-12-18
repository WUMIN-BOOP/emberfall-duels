// Pure duel engine for Emberfall Duels v2: state, turns, enemy intent,
// status effects (Burn / Poison / Weaken / Strength), element combos
// that scale, and a two-phase Thorn Warden. No DOM here.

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

// Enemy intent cycle: readable, counterable, escalates by round and
// again when the Warden drops below half health (phase two).
export function intentForTurn(turn, enraged = false) {
  const cycle = [
    { kind:'attack', value:12, label:'Thorn Strike 12' },
    { kind:'guard',  value:14, label:'Briar Guard +14 Shield' },
    { kind:'attack', value:17, label:'Heavy Lash 17' },
    { kind:'hex',    value:10, label:'Ember Hex 10 + Burn' },
    { kind:'attack', value:15, label:'Thorn Strike 15' },
    { kind:'charge', value:24, label:'Charging: Starfall Thorn 24 next' },
    { kind:'attack', value:24, label:'Starfall Thorn 24' },
    { kind:'drain',  value:11, label:'Sap Drain 11 — Warden heals' },
  ];
  const base = cycle[(turn - 1) % cycle.length];
  const escalation = Math.floor((turn - 1) / cycle.length) * 2 + (enraged ? 2 : 0);
  if (['attack','hex','drain'].includes(base.kind)) {
    const value = base.value + escalation;
    return { ...base, value, label: base.label.replace(/\d+/, String(value)) };
  }
  return { ...base };
}

export function newGame(seed = Date.now() % 2147483647) {
  const rng = makeRng(seed);
  const state = {
    screen:'title', seed, rng,
    turn:1, energy:3, maxEnergy:3,
    player:{ name:'You, the Ember Duelist', hp:32, maxHp:32, shield:0, burn:0, strength:0 },
    enemy:{ name:'The Thorn Warden', hp:96, maxHp:96, shield:0, burn:0, poison:0, handSize:5 },
    deck: shuffle(DECK_RECIPE, rng), hand:[], discard:[],
    intent: intentForTurn(1), weakened:0,
    lastElement:null, combo:0, played:0, damageDealt:0, maxCombo:0,
    message:'The Warden is watching. Play a card, or end your turn.',
    log:[], busy:false, lastPlayed:null, fx:[], enraged:false,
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

function dealDamage(state, target, amount, fxKind = 'hit') {
  const blocked = Math.min(target.shield, amount);
  target.shield -= blocked;
  const through = amount - blocked;
  target.hp = Math.max(0, target.hp - through);
  if (through > 0 || blocked > 0) {
    state.fx.push({ side: target === state.enemy ? 'enemy' : 'player', text: through > 0 ? `-${through}` : 'Blocked', kind: fxKind });
  }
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
  if (!state.enraged && state.enemy.hp <= state.enemy.maxHp / 2) {
    state.enraged = true;
    state.log.push('The Warden enrages — thorns blacken, strikes hit harder!');
  }
  return false;
}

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
  state.fx = [];

  const sameElement = state.lastElement === card.element;
  state.combo = sameElement ? state.combo + 1 : 0;
  state.maxCombo = Math.max(state.maxCombo, state.combo);
  const damaging = ['damage','surge','weaken','frost','multi','inferno'].includes(card.kind);
  const comboBonus = state.combo >= 1 && damaging ? state.combo * 2 : 0;
  const str = damaging ? state.player.strength : 0;

  let event = '';
  const hitOnce = (amount) => dealDamage(state, state.enemy, amount + comboBonus + str);
  if (card.kind === 'damage' || card.kind === 'surge') {
    let amount = card.value;
    if (card.kind === 'surge' && state.lastElement === 'ember') amount += 7;
    const hit = hitOnce(amount);
    state.damageDealt += hit.through;
    event = `${card.name} hits for ${hit.through}${hit.blocked ? ` (${hit.blocked} blocked)` : ''}.`;
  } else if (card.kind === 'multi') {
    let total = 0;
    for (let i = 0; i < 3; i++) { const h = dealDamage(state, state.enemy, card.value + str + (i === 0 ? comboBonus : 0)); total += h.through; }
    state.damageDealt += total;
    event = `${card.name}: three comets land for ${total} total.`;
  } else if (card.kind === 'inferno') {
    const hit = hitOnce(card.value);
    state.damageDealt += hit.through;
    state.enemy.burn += 4;
    event = `${card.name} hits for ${hit.through} and applies 4 Burn.`;
  } else if (card.kind === 'weaken' || card.kind === 'frost') {
    const hit = hitOnce(card.value);
    state.damageDealt += hit.through;
    const weak = card.kind === 'frost' ? 5 : 3;
    state.weakened += weak;
    event = `${card.name} hits for ${hit.through}. Warden weakened by ${weak}.`;
  } else if (card.kind === 'guard') {
    state.player.shield += card.value;
    state.fx.push({ side:'player', text:`+${card.value} Shield`, kind:'shield' });
    event = `${card.name}: +${card.value} Shield.`;
  } else if (card.kind === 'guardDraw') {
    state.player.shield += card.value;
    state.fx.push({ side:'player', text:`+${card.value} Shield`, kind:'shield' });
    drawCards(state, 1);
    event = `${card.name}: +${card.value} Shield, draw 1.`;
  } else if (card.kind === 'draw') {
    drawCards(state, card.value);
    event = `${card.name}: draw ${card.value}.`;
  } else if (card.kind === 'heal') {
    const healed = Math.min(card.value, state.player.maxHp - state.player.hp);
    state.player.hp += healed;
    state.player.shield += 5;
    state.fx.push({ side:'player', text:`+${healed} HP`, kind:'heal' });
    event = `${card.name}: heal ${healed}, +5 Shield.`;
  } else if (card.kind === 'burn') {
    state.enemy.burn += card.value;
    state.fx.push({ side:'enemy', text:`Burn ${state.enemy.burn}`, kind:'burn' });
    event = `${card.name}: Warden gains ${card.value} Burn.`;
  } else if (card.kind === 'poison') {
    state.enemy.poison += card.value;
    state.fx.push({ side:'enemy', text:`Poison ${state.enemy.poison}`, kind:'poison' });
    event = `${card.name}: Warden gains ${card.value} Poison — it never fades.`;
  } else if (card.kind === 'energy') {
    state.energy += 1;
    drawCards(state, 1);
    event = `${card.name}: +1 Energy, draw 1.`;
  } else if (card.kind === 'power') {
    state.player.strength += card.value;
    state.fx.push({ side:'player', text:`Strength ${state.player.strength}`, kind:'power' });
    event = `${card.name}: +${card.value} Strength. Every damage card hits harder.`;
  } else if (card.kind === 'phoenix') {
    const healed = Math.min(card.value, state.player.maxHp - state.player.hp);
    state.player.hp += healed;
    state.energy += 1;
    drawCards(state, 1);
    state.fx.push({ side:'player', text:`+${healed} HP`, kind:'heal' });
    event = `${card.name}: heal ${healed}, +1 Energy, draw 1.`;
  }
  if (comboBonus) event += ` Element combo +${comboBonus}!`;
  state.lastElement = card.element;
  state.message = event;
  state.log.push(event);
  checkEnd(state);
  return event;
}

export function endTurn(state) {
  if (state.screen !== 'battle' || state.busy) return null;
  const events = [];
  state.fx = [];

  if (state.enemy.burn > 0) {
    const hit = dealDamage(state, state.enemy, state.enemy.burn, 'burn');
    state.enemy.burn = Math.max(0, state.enemy.burn - 1);
    events.push(`Burn ticks for ${hit.through} on the Warden.`);
    if (checkEnd(state)) { state.message = events.join(' '); return events; }
  }
  if (state.enemy.poison > 0) {
    const hit = dealDamage(state, state.enemy, state.enemy.poison, 'poison');
    events.push(`Poison ticks for ${hit.through} on the Warden.`);
    if (checkEnd(state)) { state.message = events.join(' '); return events; }
  }
  if (state.player.burn > 0) {
    const hit = dealDamage(state, state.player, state.player.burn, 'burn');
    state.player.burn = Math.max(0, state.player.burn - 1);
    events.push(`Your Burn ticks for ${hit.through}.`);
    if (checkEnd(state)) { state.message = events.join(' '); return events; }
  }

  const intent = state.intent;
  if (intent.kind === 'attack' || intent.kind === 'hex' || intent.kind === 'drain') {
    const amount = Math.max(0, intent.value - state.weakened);
    const hit = dealDamage(state, state.player, amount);
    events.push(`Warden: ${intent.label} — you take ${hit.through}${hit.blocked ? ` (${hit.blocked} blocked)` : ''}.`);
    if (intent.kind === 'hex') { state.player.burn += 2; events.push('You gain 2 Burn.'); }
    if (intent.kind === 'drain' && hit.through > 0) {
      const healed = Math.min(hit.through, state.enemy.maxHp - state.enemy.hp);
      state.enemy.hp += healed;
      if (healed) events.push(`The Warden saps ${healed} HP back.`);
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
  state.intent = intentForTurn(state.turn, state.enraged);
  state.lastElement = null;
  state.combo = 0;
  drawCards(state, 5);
  state.message = events.join(' ') || 'A new turn. The Warden waits.';
  state.log.push(...events);
  return events;
}

export function score(state) {
  const base = state.damageDealt * 10 + state.played * 5 + state.maxCombo * 40;
  const winBonus = state.screen === 'win' ? 500 + state.player.hp * 15 : 0;
  const speedBonus = state.screen === 'win' ? Math.max(0, (12 - state.turn) * 25) : 0;
  return base + winBonus + speedBonus;
}
