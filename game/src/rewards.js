// Rewards, rest shrines and the peddler's shop for Emberfall Duels v4.
// Winning a duel pays gold and offers a 1-of-3 card draft (skippable);
// vaults and elites offer relics; shrines mend or hone; the peddler
// sells cards, a relic and mending for gold.

import { CARDS, REWARD_POOL } from './cards.js';
import { RELICS, rollRelicChoices } from './relics.js';

export function goldForWin(state, nodeType) {
  const base = nodeType === 'elite' ? 60 : nodeType === 'boss' ? 0 : 38;
  return base + (state.relics.includes('gildedSeed') && base ? 20 : 0);
}

export function rollDraft(state, shuffleFn) {
  state.rewardChoices = shuffleFn(REWARD_POOL, state.rng).slice(0, 3);
  return state.rewardChoices;
}

export function rollVault(state, shuffleFn) {
  state.relicChoices = rollRelicChoices(state, shuffleFn);
  return state.relicChoices;
}

export const REST_CHOICES = [
  { id:'mend', icon:'☾', name:'Mend', text:'Restore 14 HP beneath the moon shrine.' },
  { id:'hone', icon:'✦', name:'Hone', text:'Gain +1 Strength for the rest of the climb.' },
  { id:'study', icon:'◎', name:'Study', text:'Draft 1 of 3 cards into your deck.' },
];

export function rollShop(state, shuffleFn) {
  const discount = state.relics.includes('gildedSeed') ? 15 : 0;
  const cards = shuffleFn(REWARD_POOL, state.rng).slice(0, 3);
  const relic = rollRelicChoices(state, shuffleFn)[0] || null;
  state.shopItems = [
    ...cards.map(id => ({ kind:'card', id, price:Math.max(20, 55 - discount),
      label:CARDS[id].name, blurb:CARDS[id].text })),
    ...(relic ? [{ kind:'relic', id:relic, price:Math.max(40, 95 - discount),
      label:RELICS[relic].name, blurb:RELICS[relic].text }] : []),
    { kind:'heal', id:'heal', price:Math.max(15, 35 - discount),
      label:'Mending draught', blurb:'Restore 12 HP.' },
  ];
  return state.shopItems;
}
