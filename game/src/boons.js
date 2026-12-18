// Boons for Emberfall Duels v8: twenty moonlit blessings drafted
// 1-of-3 after every card draft. Each boon is a permanent run-long
// passive wired into the engine — a second build layer beside relics.

export const BOONS = {
  might:       { id:'might',       icon:'✦', name:'Boon of Might',       text:'Gain +1 Strength for the rest of the climb.' },
  vitality:    { id:'vitality',    icon:'♥', name:'Boon of Vitality',    text:'Gain +6 Max HP and heal 6 HP.' },
  mending:     { id:'mending',     icon:'☾', name:'Boon of Mending',     text:'Heal 12 HP now. Healing cards restore +2 more.' },
  fortune:     { id:'fortune',     icon:'◎', name:'Boon of Fortune',     text:'Gain 45 gold. Duels pay +10 gold.' },
  foresight:   { id:'foresight',   icon:'✧', name:'Boon of Foresight',   text:'Draw 1 extra card on the first turn of each duel.' },
  vigor:       { id:'vigor',       icon:'◆', name:'Boon of Vigor',       text:'Gain +1 Energy on the first turn of each duel.' },
  aegis:       { id:'aegis',       icon:'⛨', name:'Boon of the Aegis',   text:'Start every duel with +6 Shield.' },
  chains:      { id:'chains',      icon:'▲', name:'Boon of Chains',      text:'Element combo bonus is +1 more per combo level.' },
  venom:       { id:'venom',       icon:'◆', name:'Boon of Venom',       text:'Poison you apply is +1.' },
  cinders:     { id:'cinders',     icon:'▲', name:'Boon of Cinders',     text:'Burn you apply is +1.' },
  thrift:      { id:'thrift',      icon:'◎', name:'Boon of Thrift',      text:'The peddler charges you 15 less gold.' },
  secondDawn:  { id:'secondDawn',  icon:'✿', name:'Boon of Second Dawn', text:'Heal 8 HP after every duel you win.' },
  radiance:    { id:'radiance',    icon:'☀', name:'Boon of Radiance',    text:'Weakness hits deal +2 more bonus damage.' },
  deepRoots:   { id:'deepRoots',   icon:'◆', name:'Boon of Deep Roots',  text:'Gain +10 Max HP and heal 10 HP.' },
  interest:    { id:'interest',    icon:'◎', name:'Boon of Interest',    text:'After every duel you win, gain gold equal to 10% of your gold (max 20).' },
  emberVeil:   { id:'emberVeil',   icon:'▲', name:'Boon of the Ember Veil', text:'Start every duel with +10 Shield.' },
  emberMight:  { id:'emberMight',  icon:'▲', name:'Boon of Ember Might',  text:'Gain +1 Strength for the rest of the climb.' },
  tideMending: { id:'tideMending', icon:'●', name:'Boon of Tide Mending', text:'Gain +8 Max HP and heal 8 HP.' },
  starFortune: { id:'starFortune', icon:'✦', name:'Boon of Star Fortune', text:'Gain 60 gold now.' },
  thornGuard:  { id:'thornGuard',  icon:'◆', name:'Boon of Thorn Guard',  text:'Start every duel with +8 Shield.' },
};

export const BOON_POOL = Object.keys(BOONS);

export function boonById(id) { return BOONS[id]; }
export function hasBoon(state, id) { return (state.boons || []).includes(id); }

// Three unowned boons to draft between (all twenty can be collected
// over a long climb; duplicates are never offered).
export function rollBoonChoices(state, shuffleFn) {
  const unowned = BOON_POOL.filter(id => !(state.boons || []).includes(id));
  return shuffleFn(unowned, state.rng).slice(0, 3);
}
