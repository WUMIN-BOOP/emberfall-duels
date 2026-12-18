// Rewards, rest shrines, the peddler's shop and whispering-door
// events for Emberfall Duels v8. Winning a duel pays gold and offers
// a 1-of-3 card draft (skippable); vaults and elites offer relics;
// shrines mend, hone, study or forge-upgrade a card; the peddler
// sells cards, a relic, mending and card removal; events trade a
// real price for a real prize.

import { CARDS, REWARD_POOL } from './cards.js';
import { RELICS, rollRelicChoices } from './relics.js';

export function goldForWin(state, nodeType) {
  const base = nodeType === 'elite' ? 60 : nodeType === 'boss' ? 0 : 38;
  return base + (base && state.relics.includes('gildedSeed') ? 20 : 0)
    + (base && (state.boons || []).includes('fortune') ? 10 : 0)
    + (base && state.relics.includes('starLedger') ? 15 : 0);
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
  { id:'mend', icon:'☾', name:'Mend', text:'Restore 18 HP beneath the moon shrine.' },
  { id:'hone', icon:'✦', name:'Hone', text:'Gain +1 Strength for the rest of the climb.' },
  { id:'study', icon:'◎', name:'Study', text:'Draft 1 of 3 cards into your deck.' },
  { id:'forge', icon:'♜', name:'Forge', text:'Permanently upgrade one card (+3, or +1 for multi/draw).' },
  { id:'fuse', icon:'✧', name:'Fuse', text:'Fuse two recipe cards into one legendary fusion card.' },
];

// Whispering-door events: two choices each, real price, real prize.
// effect codes are resolved in engine.chooseEvent.
export const EVENTS = [
  { id:'door', icon:'?', title:'The Whispering Door',
    text:'A door with no wall breathes behind the briar. "Blood or gold," it whispers. "Either opens me."',
    choices:[
      { label:'Pay in blood', desc:'Lose 6 HP. Choose 1 of 2 relics from the hoard beyond.', effect:'bloodRelic' },
      { label:'Pay in gold', desc:'Pay 40 gold. The door exhales moonlight: heal 14 HP.', effect:'goldHeal', cost:40 },
    ] },
  { id:'gambler', icon:'◎', title:'The Ash Gambler',
    text:'A hooded figure shuffles burning cards. "One wager, duelist. The tower loves a gambler."',
    choices:[
      { label:'Wager 30 gold', desc:'Pay 30 gold. Draft 1 of 3 cards from the gambler\'s deck.', effect:'wagerDraft', cost:30 },
      { label:'Rob the table', desc:'Gain 55 gold, but the briar takes its cut: lose 5 HP.', effect:'robTable' },
    ] },
  { id:'ghost', icon:'☾', title:'The Thorn Ghost',
    text:'A pale duelist who never reached the roof. "Let me carry one of your burdens — or take my edge."',
    choices:[
      { label:'Shed a burden', desc:'Remove 1 card from your deck, free.', effect:'shedCard' },
      { label:'Take the edge', desc:'Gain +1 Strength for the climb. Lose 7 HP to the cold.', effect:'ghostEdge' },
    ] },
  { id:'pool', icon:'●', title:'The Moon Pool',
    text:'Still water mirrors a stronger you. Drinking deep changes the reflection — and the tower notices.',
    choices:[
      { label:'Drink deep', desc:'Heal 16 HP. The next foe you face hits +2 harder.', effect:'moonDrink' },
      { label:'Bless the blade', desc:'Gain +5 Max HP and heal 5 HP.', effect:'moonBless' },
    ] },
];

export function rollEvent(state, shuffleFn) {
  state.event = shuffleFn(EVENTS, state.rng)[0];
  return state.event;
}

export function rollShop(state, shuffleFn) {
  const discount = (state.relics.includes('gildedSeed') ? 15 : 0)
    + ((state.boons || []).includes('thrift') ? 15 : 0);
  const cards = shuffleFn(REWARD_POOL, state.rng).slice(0, 3);
  const relic = rollRelicChoices(state, shuffleFn)[0] || null;
  state.shopItems = [
    ...cards.map(id => ({ kind:'card', id, price:Math.max(20, 55 - discount),
      label:CARDS[id].name, blurb:CARDS[id].text })),
    ...(relic ? [{ kind:'relic', id:relic, price:Math.max(40, 95 - discount),
      label:RELICS[relic].name, blurb:RELICS[relic].text }] : []),
    { kind:'heal', id:'heal', price:Math.max(15, 35 - discount),
      label:'Mending draught', blurb:'Restore 16 HP.' },
    { kind:'remove', id:'remove', price:Math.max(25, 45 - discount),
      label:'Card removal', blurb:'The peddler burns one card from your deck. Thinner deck, sharper draws.' },
  ];
  return state.shopItems;
}
