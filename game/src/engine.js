// Pure engine for Emberfall Duels v8: climb the Thorn Tower.
// Pick a difficulty (Story / Standard / Nightmare), a Briar Rank
// (ascension.js, ranks I–V) or the daily seeded climb (daily.js),
// then a route on the branching 7-floor map — battles against twelve
// different foes, each weak to one element (weakness.js), elites,
// rest shrines (mend / hone / study / forge-upgrade / fuse two recipe
// cards into a legendary fusion card, fusion.js), treasure vaults, a
// peddler (cards, relic, mending, card removal) and whispering-door
// events — draft from 72 cards, collect 24 relics, draft 20 boons,
// fill the codex, unlock 20 achievements,
// and face the two-phase Thorn Warden on the moonlit roof. HP, deck,
// upgrades, relics and gold carry along the route. Turns, telegraphed
// intent, status effects and scaling element combos. No DOM here.

import { CARDS, DECK_RECIPE } from './cards.js';
import { MAP_NODES, nodeById, newMap, advanceMap } from './map.js';
import { RELICS, hasRelic, rollRelicChoices } from './relics.js';
import { goldForWin, rollDraft, rollVault, rollShop, rollEvent } from './rewards.js';
import { BOONS, hasBoon, rollBoonChoices } from './boons.js';
import { rankByNumber } from './ascension.js';
import { dailySeed, dailyModifier, dailyLabel } from './daily.js';
import { weaknessFor, weaknessBonus } from './weakness.js';
import { findFusion } from './fusion.js';
import { gradeFor } from './grade.js';
export { gradeFor };

export const DIFFICULTIES = {
  story:     { id:'story',     label:'Story',     blurb:'Foes −20% HP, −2 power · score ×0.8',
               hpMult:0.8,  powerDelta:-2, scoreMult:0.8 },
  standard:  { id:'standard',  label:'Standard',  blurb:'The tower as intended · score ×1',
               hpMult:1,    powerDelta:0,  scoreMult:1 },
  nightmare: { id:'nightmare', label:'Nightmare', blurb:'Foes +25% HP, +2 power · score ×1.5',
               hpMult:1.25, powerDelta:2,  scoreMult:1.5 },
};

export const FOES = {
  sprite:    { name:'The Briar Sprite',   title:'Keeper of the gate',    hp:52,  variant:'sprite',    power:0, cycle:'sprite' },
  acolyte:   { name:'The Ash Acolyte',    title:'Summoner of imps',      hp:64,  variant:'acolyte',   power:1, cycle:'acolyte' },
  revenant:  { name:'The Briar Revenant', title:'Warden of the crypt',   hp:76,  variant:'knight',    power:3, cycle:'standard' },
  knight:    { name:'The Thorn Knight',   title:'Champion of the hedge', hp:88,  variant:'knight',    power:4, cycle:'standard' },
  hexweaver: { name:'The Hex Weaver',     title:'Curser of the gallery', hp:80,  variant:'hexweaver', power:3, cycle:'hexweaver' },
  duelist:   { name:'The Mirror Duelist', title:'Flurry of the balcony', hp:86,  variant:'duelist',   power:4, cycle:'duelist' },
  oracle:    { name:'The Star Oracle',    title:'Reader of falling stars', hp:88, variant:'oracle',  power:3, cycle:'oracle' },
  serpent:   { name:'The Moon Serpent',   title:'Coil of the flooded stair', hp:90, variant:'serpent', power:4, cycle:'serpent' },
  gargoyle:  { name:'The Ember Gargoyle', title:'Stone sentinel of the perch', hp:96, variant:'gargoyle', power:5, cycle:'gargoyle' },
  chimera:   { name:'The Ember Chimera',  title:'Three throats, one hunger', hp:84,  variant:'chimera',  power:4, cycle:'chimera' },
  wraith:    { name:'The Moon Wraith',    title:'Gallery of the drowned moon', hp:80, variant:'wraith',  power:4, cycle:'wraith' },
  warden:    { name:'The Thorn Warden',   title:'Lord of the briar',     hp:112, variant:'warden',    power:5, cycle:'warden' },
};
export const ENEMIES = Object.values(FOES);

// Run achievements: unlocked live by the engine, shown on the
// achievements panel (A) and the victory / defeat screens.
export const ACHIEVEMENTS = [
  { id:'firstBlood',  icon:'⚔', name:'First Blood',    text:'Win your first duel.' },
  { id:'combo4',      icon:'▲', name:'Element Chain',  text:'Reach a ×4 element combo.' },
  { id:'eliteSlayer', icon:'♞', name:'Elite Slayer',   text:'Defeat an elite foe.' },
  { id:'relic3',      icon:'✦', name:'Relic Hunter',   text:'Hold 3 relics at once.' },
  { id:'rich',        icon:'◎', name:'Gilded',         text:'Hold 150 gold at once.' },
  { id:'flawless',    icon:'☾', name:'Untouchable',    text:'Win a duel without losing HP.' },
  { id:'phoenixRise', icon:'✿', name:'Phoenix Rise',   text:'Rise from death via the Phoenix Feather.' },
  { id:'towerClimber',icon:'♜', name:'Tower Climber',  text:'Defeat the Thorn Warden and take the ember.' },
  { id:'boon3',       icon:'✧', name:'Moon-Blessed',   text:'Draft 3 boons in one climb.' },
  { id:'codexHalf',   icon:'▦', name:'Codex Keeper',   text:'Discover 24 different cards in one climb.' },
  { id:'firstFusion', icon:'✧', name:'Fusion Smith',   text:'Fuse two cards into a legendary fusion card.' },
  { id:'weakPoint',   icon:'☀', name:'Weak Point',     text:'Land 5 weakness hits in one climb.' },
  { id:'dailyEmber',  icon:'☾', name:'Daily Ember',    text:'Win the daily seeded climb.' },
  { id:'briarAscendant', icon:'♛', name:'Briar Ascendant', text:'Win the climb at Briar Rank III or higher.' },
  { id:'perfectGuard', icon:'⛨', name:'Perfect Guard', text:'Block a whole intent with Shield 3 times in one climb.' },
  { id:'interrupt',    icon:'✦', name:'Interrupt',     text:'Deal 15+ damage while a foe charges to break its heavy strike.' },
  { id:'relic6',       icon:'♛', name:'Hoard Keeper',  text:'Hold 6 relics at once.' },
  { id:'boon6',        icon:'☾', name:'Moon Court',    text:'Draft 6 boons in one climb.' },
  { id:'spectrumTurn', icon:'✧', name:'Full Spectrum', text:'Play all four elements in one turn.' },
  { id:'sixDuels',     icon:'♜', name:'Wardenbane',    text:'Win 6 duels in one climb.' },
];

export function unlock(state, id) {
  if (!state.achievements.includes(id)) {
    state.achievements.push(id);
    const a = ACHIEVEMENTS.find(x => x.id === id);
    if (a) state.log.push(`Achievement unlocked: ${a.name} — ${a.text}`);
  }
}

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

// Enemy intent cycles: readable, counterable, escalates by round.
// Each foe family fights differently — the Acolyte summons imps
// (+Shield, +power), the Hex Weaver curses your Energy, the Mirror
// Duelist flurries three hits, and the enraged Warden gains the
// Thorn Nova (shatters half your Shield, burns you).
const INTENT_CYCLES = {
  sprite: [
    { kind:'attack', value:8,  label:'Thorn Strike 8' },
    { kind:'guard',  value:12, label:'Briar Guard +12 Shield' },
    { kind:'attack', value:11, label:'Heavy Lash 11' },
    { kind:'hex',    value:6,  label:'Ember Hex 6 + Burn' },
    { kind:'attack', value:10, label:'Thorn Strike 10' },
    { kind:'charge', value:18, label:'Charging: Starfall Thorn next turn' },
    { kind:'attack', value:18, label:'Starfall Thorn 18' },
    { kind:'drain',  value:7,  label:'Sap Drain 7 — foe heals' },
  ],
  standard: [
    { kind:'attack', value:8,  label:'Thorn Strike 8' },
    { kind:'guard',  value:14, label:'Briar Guard +14 Shield' },
    { kind:'attack', value:13, label:'Heavy Lash 13' },
    { kind:'hex',    value:6,  label:'Ember Hex 6 + Burn' },
    { kind:'attack', value:11, label:'Thorn Strike 11' },
    { kind:'charge', value:20, label:'Charging: Starfall Thorn next turn' },
    { kind:'attack', value:20, label:'Starfall Thorn 20' },
    { kind:'drain',  value:7,  label:'Sap Drain 7 — foe heals' },
  ],
  acolyte: [
    { kind:'attack', value:7,  label:'Cinder Bolt 7' },
    { kind:'summon', value:10, label:'Summon Briar Imp: +10 Shield, foe grows stronger' },
    { kind:'hex',    value:6,  label:'Ember Hex 6 + Burn' },
    { kind:'attack', value:10, label:'Cinder Bolt 10' },
    { kind:'summon', value:12, label:'Summon Briar Imp: +12 Shield, foe grows stronger' },
    { kind:'attack', value:13, label:'Ashen Wrath 13' },
    { kind:'guard',  value:14, label:'Ashen Ward +14 Shield' },
    { kind:'drain',  value:7,  label:'Sap Drain 7 — foe heals' },
  ],
  hexweaver: [
    { kind:'curse',  value:5,  label:'Hex Curse 5 — your next turn loses 1 Energy' },
    { kind:'attack', value:10, label:'Web Lash 10' },
    { kind:'guard',  value:13, label:'Silk Ward +13 Shield' },
    { kind:'hex',    value:7,  label:'Venom Hex 7 + Burn' },
    { kind:'curse',  value:6,  label:'Hex Curse 6 — your next turn loses 1 Energy' },
    { kind:'attack', value:14, label:'Strangling Web 14' },
    { kind:'drain',  value:8,  label:'Sap Drain 8 — foe heals' },
    { kind:'attack', value:11, label:'Web Lash 11' },
  ],
  duelist: [
    { kind:'flurry', value:4,  label:'Mirror Flurry: 4 damage ×3' },
    { kind:'attack', value:11, label:'Rapier Thrust 11' },
    { kind:'guard',  value:12, label:'Mirror Guard +12 Shield' },
    { kind:'flurry', value:5,  label:'Mirror Flurry: 5 damage ×3' },
    { kind:'charge', value:19, label:'Charging: Shattering Riposte next turn' },
    { kind:'attack', value:19, label:'Shattering Riposte 19' },
    { kind:'attack', value:12, label:'Rapier Thrust 12' },
    { kind:'drain',  value:7,  label:'Sap Drain 7 — foe heals' },
  ],
  oracle: [
    { kind:'curse',  value:6,  label:'Star Curse 6 — your next turn loses 1 Energy' },
    { kind:'flurry', value:4,  label:'Comet Flurry: 4 damage ×3' },
    { kind:'guard',  value:15, label:'Constellation Ward +15 Shield' },
    { kind:'hex',    value:8,  label:'Nova Hex 8 + Burn' },
    { kind:'charge', value:20, label:'Charging: Falling Star next turn' },
    { kind:'attack', value:20, label:'Falling Star 20' },
    { kind:'drain',  value:8,  label:'Star Drain 8 — foe heals' },
    { kind:'attack', value:13, label:'Meteor Shard 13' },
  ],
  serpent: [
    { kind:'flurry', value:4,  label:'Coil Flurry: 4 damage ×3' },
    { kind:'drain',  value:8,  label:'Moon Drain 8 — foe heals' },
    { kind:'guard',  value:14, label:'Scale Guard +14 Shield' },
    { kind:'curse',  value:6,  label:'Tide Curse 6 — your next turn loses 1 Energy' },
    { kind:'attack', value:14, label:'Serpent Strike 14' },
    { kind:'charge', value:20, label:'Charging: Flood Fang next turn' },
    { kind:'attack', value:20, label:'Flood Fang 20' },
    { kind:'hex',    value:7,  label:'Venom Hex 7 + Burn' },
  ],
  gargoyle: [
    { kind:'guard',  value:16, label:'Stone Guard +16 Shield' },
    { kind:'attack', value:13, label:'Stone Talon 13' },
    { kind:'nova',   value:11, label:'Ember Nova 11 — shatters half your Shield, +3 Burn' },
    { kind:'attack', value:11, label:'Wing Buffet 11' },
    { kind:'summon', value:12, label:'Wake a Briar Imp: +12 Shield, foe grows stronger' },
    { kind:'charge', value:22, label:'Charging: Meteor Perch next turn' },
    { kind:'attack', value:22, label:'Meteor Perch 22' },
    { kind:'drain',  value:8,  label:'Stone Drain 8 — foe heals' },
  ],
  warden: [
    { kind:'attack', value:9,  label:'Thorn Strike 9' },
    { kind:'guard',  value:15, label:'Briar Guard +15 Shield' },
    { kind:'attack', value:14, label:'Heavy Lash 14' },
    { kind:'hex',    value:7,  label:'Ember Hex 7 + Burn' },
    { kind:'attack', value:12, label:'Thorn Strike 12' },
    { kind:'charge', value:21, label:'Charging: Starfall Thorn next turn' },
    { kind:'attack', value:21, label:'Starfall Thorn 21' },
    { kind:'drain',  value:8,  label:'Sap Drain 8 — foe heals' },
  ],
  chimera: [
    { kind:'flurry', value:4,  label:'Triple Bite: 4 damage ×3' },
    { kind:'nova',   value:11, label:'Ember Breath 11 — shatters half your Shield, +3 Burn' },
    { kind:'guard',  value:14, label:'Scale Guard +14 Shield' },
    { kind:'attack', value:14, label:'Lion Maw 14' },
    { kind:'charge', value:22, label:'Charging: Triune Roar next turn' },
    { kind:'attack', value:22, label:'Triune Roar 22' },
    { kind:'drain',  value:8,  label:'Serpent Drain 8 — foe heals' },
    { kind:'hex',    value:7,  label:'Goat Hex 7 + Burn' },
  ],
  wraith: [
    { kind:'curse',  value:6,  label:'Moon Curse 6 — your next turn loses 1 Energy' },
    { kind:'drain',  value:8,  label:'Tide Drain 8 — foe heals' },
    { kind:'flurry', value:4,  label:'Pale Flurry: 4 damage ×3' },
    { kind:'guard',  value:15, label:'Mist Ward +15 Shield' },
    { kind:'attack', value:14, label:'Wraith Touch 14' },
    { kind:'charge', value:21, label:'Charging: Drowned Moon next turn' },
    { kind:'attack', value:21, label:'Drowned Moon 21' },
    { kind:'hex',    value:7,  label:'Cold Hex 7 + Burn' },
  ],
  // Phase two: the Warden stops fencing and starts gardening with fire.
  wardenEnraged: [
    { kind:'nova',   value:13, label:'Thorn Nova 13 — shatters half your Shield, +3 Burn' },
    { kind:'attack', value:15, label:'Blackthorn Lash 15' },
    { kind:'summon', value:14, label:'Summon Briar Imp: +14 Shield, foe grows stronger' },
    { kind:'flurry', value:6,  label:'Thorn Flurry: 6 damage ×3' },
    { kind:'charge', value:23, label:'Charging: Starfall Thorn next turn' },
    { kind:'attack', value:23, label:'Starfall Thorn 23' },
    { kind:'nova',   value:15, label:'Thorn Nova 15 — shatters half your Shield, +3 Burn' },
    { kind:'drain',  value:9,  label:'Sap Drain 9 — foe heals' },
  ],
};

export function intentForTurn(turn, enraged = false, power = 4, cycle = 'standard') {
  const table = enraged && cycle === 'warden' ? INTENT_CYCLES.wardenEnraged
    : INTENT_CYCLES[cycle] || INTENT_CYCLES.standard;
  const base = table[(turn - 1) % table.length];
  const escalation = Math.floor((turn - 1) / table.length) * 2 + (enraged ? 2 : 0) + power;
  if (['attack','hex','drain','curse','flurry','nova'].includes(base.kind)) {
    const value = Math.max(1, base.value + escalation);
    return { ...base, value, label: base.label.replace(/\d+/, String(value)) };
  }
  return { ...base };
}

export function newGame(seed = Date.now() % 2147483647, difficulty = 'standard', opts = {}) {
  const daily = !!opts.daily;
  const rank = rankByNumber(opts.rank || 0).rank;
  if (daily) seed = dailySeed();
  const rng = makeRng(seed);
  const state = {
    screen:'title', seed, rng, rank, daily,
    dailyModifier: daily ? dailyModifier().id : null,
    dailyLabel: daily ? dailyLabel() : '',
    fusions:0, duelsWon:0, weaknessHits:0, fusionPick:[], perfectGuards:0, interrupts:0, weakHitThisTurn:false, chargeDamage:0, interrupted:false, guardEnergy:0,
    difficulty: DIFFICULTIES[difficulty] ? difficulty : 'standard',
    battle:0, battlesTotal:7, cleared:0,
    boons:[], boonChoices:[], seenFoes:[], firstDamageUsed:false,
    map:newMap(), node:null, gold:60, relics:['emberCharm'], relicChoices:[],
    shopItems:[], lastGold:0, phoenixUsed:false, firstEmberUsed:false,
    runDeck:[...DECK_RECIPE], drafted:[], upgraded:{},
    event:null, removeReturn:null, nextFoePower:0,
    achievements:[], overlay:null, musicOn:false,
    turn:1, energy:3, maxEnergy:3,
    player:{ name:'You, the Ember Duelist', hp:46, maxHp:46, shield:0, burn:0, strength:0, curse:0 },
    enemy:null,
    deck:[], hand:[], discard:[], exhausted:[],
    intent:null, weakened:0, retainHand:false, battleStartHp:46,
    lastElement:null, combo:0, played:0, damageDealt:0, maxCombo:0,
    elementsThisTurn:[], prevPlayed:null,
    message:'', log:[], busy:false, lastPlayed:null, fx:[], enraged:false,
    rewardChoices:[],
  };
  // Briar Rank and daily-seed starting adjustments (real, not cosmetic).
  state.gold = Math.max(0, state.gold + rankByNumber(rank).startGold);
  if (daily) {
    const mod = dailyModifier();
    if (mod.id === 'emberDawn') state.player.strength += 1;
    else if (mod.id === 'moonPurse') state.gold += 80;
    else if (mod.id === 'thornHarvest') state.relics.push('thornIdol');
    else if (mod.id === 'starfallGift') { state.runDeck.push('supernova'); state.drafted.push('supernova'); }
    else if (mod.id === 'glassTower') { state.player.maxHp -= 6; state.player.hp -= 6; }
    else if (mod.id === 'tideBlessing') {
      state.relics.push('tidePearl');
      state.player.maxHp += 4; state.player.hp += 4;
    }
    state.message = `${state.dailyLabel} — ${mod.text} Choose your route up.`;
  } else {
    state.message = 'The Thorn Tower rises through the moonlight. Choose your route up.';
  }
  return state;
}

// Forge upgrades: +3 to a card's value (+1 per hit / per draw for
// multi-hit and draw cards), permanent for the rest of the run.
export function upgradeBonus(card, level) {
  if (!level) return 0;
  return ['multi','draw','discardDraw'].includes(card.kind) ? level : level * 3;
}
export function effValue(state, card) {
  const level = (state.upgraded && state.upgraded[card.id]) || 0;
  return card.value + upgradeBonus(card, level)
    + (level && state.relics && state.relics.includes('starforge') ? level : 0);
}

// Start the duel at a map node: fresh foe scaled by difficulty,
// reshuffled run deck; HP / Strength / relics / upgrades carry over.
export function setupBattle(state, node) {
  const def = FOES[node.foe];
  const diff = DIFFICULTIES[state.difficulty] || DIFFICULTIES.standard;
  const rankDef = rankByNumber(state.rank || 0);
  const hp = Math.round(def.hp * diff.hpMult * rankDef.foeHpMult);
  const power = Math.max(0, def.power + diff.powerDelta + rankDef.foePower
    + (state.dailyModifier === 'emberDawn' ? 1 : 0) + (state.nextFoePower || 0));
  state.nextFoePower = 0;
  state.node = node;
  state.battle = node.floor - 1;
  state.turn = 1; state.maxEnergy = 3;
  state.energy = 3 + (hasRelic(state, 'briarBoots') ? 1 : 0) + (hasBoon(state, 'vigor') ? 1 : 0) + (hasRelic(state, 'dawnBell') ? 1 : 0);
  state.enemy = { name:def.name, title:`Floor ${node.floor} · ${def.title}`, variant:def.variant,
    foeId:node.foe, cycle:def.cycle, power, hp, maxHp:hp, shield:0, burn:0, poison:0, handSize:5 };
  state.player.shield = (hasRelic(state, 'tidePearl') ? 8 : 0)
    + (hasRelic(state, 'glacierHeart') ? 5 : 0) + (hasBoon(state, 'aegis') ? 6 : 0)
    + (hasBoon(state, 'emberVeil') ? 10 : 0) + (hasRelic(state, 'moonDial') ? 4 : 0)
    + (hasRelic(state, 'tideCrown') ? 12 : 0) + (hasBoon(state, 'thornGuard') ? 8 : 0);
  if (hasRelic(state, 'venomVial')) state.enemy.poison = 3;
  if (!state.seenFoes.includes(node.foe)) state.seenFoes.push(node.foe);
  state.player.burn = 0;
  state.player.curse = 0;
  state.battleStartHp = state.player.hp;
  state.deck = shuffle(state.runDeck, state.rng);
  state.hand = []; state.discard = []; state.exhausted = [];
  state.intent = intentForTurn(1, false, power, def.cycle);
  state.weakened = 0; state.lastElement = null; state.combo = 0;
  state.lastPlayed = null; state.prevPlayed = null; state.fx = []; state.enraged = false;
  state.firstEmberUsed = false; state.firstDamageUsed = false; state.retainHand = false; state.elementsThisTurn = [];
  state.weakHitThisTurn = false; state.chargeDamage = 0; state.interrupted = false; state.guardEnergy = 0;
  const weak = weaknessFor(node.foe);
  state.enemy.weakness = weak ? weak.element : null;
  state.message = node.type === 'boss'
    ? 'The Thorn Warden rises on the moonlit roof. Take the ember, or feed the hedge.'
    : node.type === 'elite'
      ? `${def.name} salutes — then levels a weapon of living briar.`
      : `${def.name} bars the way at ${node.name}. Play a card, or end your turn.`;
  drawCards(state, 5 + (hasRelic(state, 'starCompass') ? 1 : 0) + (hasBoon(state, 'foresight') ? 1 : 0));
  return state;
}

// --- tower route: pick a reachable node and enter it ---
export function chooseNode(state, id) {
  if (state.screen !== 'map' || !state.map.available.includes(id)) return null;
  const node = nodeById(id);
  state.map.current = id;
  state.node = node;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    setupBattle(state, node);
    state.screen = 'battle';
  } else if (node.type === 'rest') {
    state.screen = 'rest';
    state.message = `A quiet shrine at ${node.name}. Mend, hone, study, or forge?`;
  } else if (node.type === 'treasure') {
    state.screen = 'relic';
    rollVault(state, shuffle);
    state.message = `The ${node.name} hoard glitters. Choose one relic.`;
  } else if (node.type === 'shop') {
    state.screen = 'shop';
    rollShop(state, shuffle);
    state.message = 'The peddler bows. "Cards, curios, mending, removals — gold talks, duelist."';
  } else if (node.type === 'event') {
    state.screen = 'event';
    rollEvent(state, shuffle);
    state.message = state.event.text;
  }
  state.log.push(`Climbed to ${node.name} (floor ${node.floor}).`);
  return node;
}

function backToMap(state, message) {
  advanceMap(state.map);
  state.cleared = state.map.cleared;
  state.screen = 'map';
  state.message = message;
}

export function chooseRest(state, choice) {
  if (state.screen !== 'rest') return null;
  if (choice === 'mend') {
    const amount = 18 + (hasRelic(state, 'moonChalice') ? 6 : 0);
    const healed = Math.min(amount, state.player.maxHp - state.player.hp);
    state.player.hp += healed;
    backToMap(state, `You mend ${healed} HP beneath the shrine. The tower waits above.`);
  } else if (choice === 'hone') {
    state.player.strength += 1;
    backToMap(state, 'You hone your edge: +1 Strength for the rest of the climb.');
  } else if (choice === 'study') {
    rollDraft(state, shuffle);
    state.screen = 'reward';
    state.message = 'By shrine-light you study three cards. Draft one into your deck.';
  } else if (choice === 'forge') {
    state.screen = 'forge';
    state.message = 'The shrine forge flares. Choose one card to upgrade permanently.';
  } else if (choice === 'fuse') {
    state.screen = 'fusion';
    state.fusionPick = [];
    state.message = 'The shrine crucible glows. Pick two recipe cards to fuse into a legend.';
  } else return null;
  return choice;
}

// Forge: permanently upgrade one card in the run deck.
export function forgeCard(state, id) {
  if (state.screen !== 'forge' || !state.runDeck.includes(id)) return null;
  if (['echo','energy'].includes(CARDS[id].kind)) return null;
  state.upgraded[id] = (state.upgraded[id] || 0) + 1;
  const card = CARDS[id];
  backToMap(state, `Forged: ${card.name} is now ${card.name}+${state.upgraded[id]} (value ${effValue(state, card)}). Upward.`);
  state.log.push(`Forged ${card.name} to +${state.upgraded[id]}.`);
  return id;
}

// Fusion: pick two deck cards at a shrine; a recipe pair is consumed
// and the legendary fusion card joins the deck (fusion.js recipes).
export function pickFusion(state, id) {
  if (state.screen !== 'fusion' || !state.runDeck.includes(id)) return null;
  if (state.fusionPick.length === 1 && state.fusionPick[0] === id
      && state.runDeck.filter(x => x === id).length < 2) {
    state.fusionPick = [];
    state.message = 'You set the card back down. Pick two recipe cards to fuse.';
    return 'cleared';
  }
  state.fusionPick.push(id);
  if (state.fusionPick.length < 2) {
    state.message = `${CARDS[id].name} waits in the crucible. Pick its fusion partner.`;
    return 'picked';
  }
  const [a, b] = state.fusionPick;
  state.fusionPick = [];
  const recipe = findFusion(a, b);
  if (!recipe) {
    state.message = `${CARDS[a].name} and ${CARDS[b].name} refuse to fuse — no recipe joins them. Pick a recipe pair.`;
    return 'no-recipe';
  }
  for (const ingredient of [a, b]) state.runDeck.splice(state.runDeck.indexOf(ingredient), 1);
  state.runDeck.push(recipe.result);
  state.drafted.push(recipe.result);
  if (hasRelic(state, 'starAnvil')) state.upgraded[recipe.result] = (state.upgraded[recipe.result] || 0) + 1;
  state.fusions += 1;
  unlock(state, 'firstFusion');
  state.log.push(`Fused ${CARDS[a].name} + ${CARDS[b].name} into ${CARDS[recipe.result].name}.`);
  backToMap(state, `Fusion! ${CARDS[a].name} + ${CARDS[b].name} become ${CARDS[recipe.result].name} — ${CARDS[recipe.result].text} Upward.`);
  return recipe.result;
}

export function chooseRelic(state, index) {
  if (state.screen !== 'relic') return null;
  const id = state.relicChoices[index];
  if (!id) return null;
  gainRelic(state, id);
  state.relicChoices = [];
  backToMap(state, `${RELICS[id].name} is yours — ${RELICS[id].text}`);
  return id;
}

export function gainRelic(state, id) {
  if (!state.relics.includes(id)) state.relics.push(id);
  if (id === 'wardenKey') state.player.strength += 1;
  if (id === 'ironBriar') { state.player.maxHp += 6; state.player.hp += 6; }
  if (state.relics.length >= 3) unlock(state, 'relic3');
  if (state.relics.length >= 6) unlock(state, 'relic6');
  state.log.push(`Gained relic ${RELICS[id].name}.`);
}

export function buyShopItem(state, index) {
  if (state.screen !== 'shop') return null;
  const item = state.shopItems[index];
  if (!item || item.sold || state.gold < item.price) return 'cannot';
  if (item.kind === 'remove' && state.runDeck.length <= 8) return 'cannot';
  state.gold -= item.price;
  item.sold = true;
  if (item.kind === 'card') { state.runDeck.push(item.id); state.drafted.push(item.id); }
  else if (item.kind === 'relic') gainRelic(state, item.id);
  else if (item.kind === 'heal') {
    const healed = Math.min(16, state.player.maxHp - state.player.hp);
    state.player.hp += healed;
  } else if (item.kind === 'remove') {
    state.removeReturn = 'shop';
    state.screen = 'remove';
    state.message = 'The peddler stokes a brazier. Choose one card to burn from your deck.';
    return item;
  }
  state.message = `Bought ${item.label} for ${item.price} gold. ${state.gold} gold left.`;
  return item;
}

// Remove one copy of a card from the run deck (shop or event).
export function removeCard(state, id) {
  if (state.screen !== 'remove') return null;
  const at = state.runDeck.indexOf(id);
  if (at < 0 || state.runDeck.length <= 8) return null;
  state.runDeck.splice(at, 1);
  state.log.push(`Removed ${CARDS[id].name} from the deck (${state.runDeck.length} cards left).`);
  if (state.removeReturn === 'shop') {
    state.screen = 'shop';
    state.message = `${CARDS[id].name} burns away. ${state.runDeck.length} cards remain. Anything else?`;
  } else {
    backToMap(state, `The ghost carries ${CARDS[id].name} into the briar. ${state.runDeck.length} cards remain.`);
  }
  state.removeReturn = null;
  return id;
}

export function leaveShop(state) {
  if (state.screen !== 'shop') return null;
  backToMap(state, 'You leave the peddler counting coins. Upward.');
  return true;
}

// Whispering-door event: pick one of two priced choices.
export function chooseEvent(state, index) {
  if (state.screen !== 'event' || !state.event) return null;
  const choice = state.event.choices[index];
  if (!choice) return null;
  if (choice.cost && state.gold < choice.cost) return 'cannot';
  if (choice.cost) state.gold -= choice.cost;
  const fx = choice.effect;
  state.log.push(`Event "${state.event.title}": ${choice.label}.`);
  if (fx === 'bloodRelic') {
    state.player.hp = Math.max(1, state.player.hp - 6);
    state.screen = 'relic';
    rollVault(state, shuffle);
    state.message = 'Blood on the threshold — the door swings wide. Choose one relic.';
  } else if (fx === 'goldHeal') {
    const healed = Math.min(14, state.player.maxHp - state.player.hp);
    state.player.hp += healed;
    backToMap(state, `Moonlight pours through the door: healed ${healed} HP.`);
  } else if (fx === 'wagerDraft') {
    rollDraft(state, shuffle);
    state.screen = 'reward';
    state.message = 'The gambler fans three burning cards. Draft one.';
  } else if (fx === 'robTable') {
    state.gold += 55;
    state.player.hp = Math.max(1, state.player.hp - 5);
    if (state.gold >= 150) unlock(state, 'rich');
    backToMap(state, 'You sweep 55 gold off the table and take a thorn for it (−5 HP).');
  } else if (fx === 'shedCard') {
    state.removeReturn = 'map';
    state.screen = 'remove';
    state.message = 'The ghost waits, patient as frost. Choose one card to shed.';
  } else if (fx === 'ghostEdge') {
    state.player.strength += 1;
    state.player.hp = Math.max(1, state.player.hp - 7);
    backToMap(state, 'The ghost\'s edge settles into your hand: +1 Strength (−7 HP).');
  } else if (fx === 'moonDrink') {
    const healed = Math.min(16, state.player.maxHp - state.player.hp);
    state.player.hp += healed;
    state.nextFoePower = 2;
    backToMap(state, `You drink deep: healed ${healed} HP. Somewhere above, a foe sharpens its thorns (+2 power).`);
  } else if (fx === 'moonBless') {
    state.player.maxHp += 5;
    state.player.hp += 5;
    backToMap(state, 'The pool blesses you: +5 Max HP.');
  } else return null;
  state.event = null;
  return choice;
}

// After a won duel: draft 1 of 3 (or skip with index -1), then map.
export function chooseReward(state, index) {
  if (state.screen !== 'reward') return null;
  const id = index >= 0 ? state.rewardChoices[index] : null;
  if (index >= 0 && !id) return null;
  let note = 'You skip the draft and travel light.';
  if (id) {
    state.runDeck.push(id);
    state.drafted.push(id);
    note = `${CARDS[id].name} joins your deck.`;
  }
  state.rewardChoices = [];
  state.log.push(note);
  if (new Set([...state.runDeck, ...state.drafted]).size >= 24) unlock(state, 'codexHalf');
  state.boonChoices = rollBoonChoices(state, shuffle);
  if (state.boonChoices.length) {
    state.screen = 'boon';
    state.message = `${note} The moon offers a boon — draft 1 of ${state.boonChoices.length}.`;
  } else {
    backToMap(state, `${note} Choose your next route up the tower.`);
  }
  return id || 'skipped';
}

// Boon draft: pick 1 of 3 permanent blessings, then back to the map.
export function chooseBoon(state, index) {
  if (state.screen !== 'boon') return null;
  const id = state.boonChoices[index];
  if (!id) return null;
  if (!state.boons.includes(id)) state.boons.push(id);
  if (id === 'might') state.player.strength += 1;
  else if (id === 'vitality') { state.player.maxHp += 6; state.player.hp += 6; }
  else if (id === 'mending') state.player.hp = Math.min(state.player.maxHp, state.player.hp + 12);
  else if (id === 'fortune') { state.gold += 45; if (state.gold >= 150) unlock(state, 'rich'); }
  else if (id === 'deepRoots') { state.player.maxHp += 10; state.player.hp += 10; }
  else if (id === 'emberMight') state.player.strength += 1;
  else if (id === 'tideMending') { state.player.maxHp += 8; state.player.hp += 8; }
  else if (id === 'starFortune') { state.gold += 60; if (state.gold >= 150) unlock(state, 'rich'); }
  if (state.boons.length >= 3) unlock(state, 'boon3');
  if (state.boons.length >= 6) unlock(state, 'boon6');
  state.boonChoices = [];
  state.log.push(`Drafted boon ${BOONS[id].name}.`);
  backToMap(state, `${BOONS[id].name} is yours — ${BOONS[id].text} Choose your next route up.`);
  return id;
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
    const node = state.node;
    state.lastGold = goldForWin(state, node ? node.type : 'battle')
      + (hasBoon(state, 'interest') && node && node.type !== 'boss'
        ? Math.min(20, Math.floor(state.gold * 0.1)) : 0);
    state.gold += state.lastGold;
    if (hasBoon(state, 'secondDawn')) {
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + 8);
    }
    if (hasRelic(state, 'thornHeart')) {
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + 6);
    }
    state.duelsWon = (state.duelsWon || 0) + 1;
    if (state.duelsWon >= 6) unlock(state, 'sixDuels');
    unlock(state, 'firstBlood');
    if (node && node.type === 'elite') unlock(state, 'eliteSlayer');
    if (state.gold >= 150) unlock(state, 'rich');
    if (state.player.hp >= state.battleStartHp) unlock(state, 'flawless');
    if (node && node.type === 'boss') {
      unlock(state, 'towerClimber');
      if (state.daily) unlock(state, 'dailyEmber');
      if ((state.rank || 0) >= 3) unlock(state, 'briarAscendant');
      advanceMap(state.map);
      state.cleared = state.map.cleared;
      state.screen = 'win';
      state.message = 'The Thorn Warden bows on the moonlit roof. The tower is climbed — the ember is yours.';
    } else {
      let relicNote = '';
      if (node && node.type === 'elite') {
        const prize = rollRelicChoices(state, shuffle)[0];
        if (prize) { gainRelic(state, prize); relicNote = ` Elite spoils: ${RELICS[prize].name}!`; }
      }
      state.screen = 'reward';
      rollDraft(state, shuffle);
      state.message = `${state.enemy.name} yields! +${state.lastGold} gold.${relicNote} Draft one card, or skip.`;
    }
    return true;
  }
  if (state.player.hp <= 0) {
    if (hasRelic(state, 'phoenixFeather') && !state.phoenixUsed) {
      state.phoenixUsed = true;
      state.player.hp = 10;
      state.player.shield = 6;
      unlock(state, 'phoenixRise');
      state.log.push('The Phoenix Feather flares — you rise at 10 HP!');
      state.message = 'The Phoenix Feather flares — you rise at 10 HP!';
      return false;
    }
    state.screen = 'loss';
    state.message = `The briar closes over ${state.node ? state.node.name : 'the tower'}. The ember stays — this time.`;
    return true;
  }
  if (!state.enraged && state.enemy.hp <= state.enemy.maxHp / 2) {
    state.enraged = true;
    state.enemy.power += 1;
    state.intent = intentForTurn(state.turn, true, state.enemy.power, state.enemy.cycle);
    state.log.push(state.enemy.variant === 'warden'
      ? 'The Warden enrages — phase two: Thorn Novas, flurries and summoned imps!'
      : `${state.enemy.name} enters phase two — enraged, +1 power, heavier intents!`);
  }
  return false;
}

const DAMAGING = ['damage','surge','weaken','frost','multi','inferno','exhaust','shieldStrike','spectrum'];

// Apply one card's effect. Split from playCard so Echo can repeat the
// previous card through exactly the same rules. `bonuses` carries the
// combo / Strength / Ember Charm additions for damaging kinds.
function applyEffect(state, card, bonuses, depth = 0) {
  const value = effValue(state, card);
  const { comboBonus, str, charmBonus } = bonuses;
  const hitOnce = (amount) => dealDamage(state, state.enemy, amount + comboBonus + str + charmBonus);
  let event = '';
  if (card.kind === 'damage' || card.kind === 'surge' || card.kind === 'exhaust') {
    let amount = value;
    if (card.kind === 'surge' && state.lastElement === 'ember') amount += 7;
    const hit = hitOnce(amount);
    state.damageDealt += hit.through;
    event = `${card.name} hits for ${hit.through}${hit.blocked ? ` (${hit.blocked} blocked)` : ''}.`;
    if (card.kind === 'exhaust') event += ' Exhausted — gone for this duel.';
  } else if (card.kind === 'shieldStrike') {
    const amount = state.player.shield + value;
    const hit = hitOnce(amount);
    state.damageDealt += hit.through;
    event = `${card.name}: your ${state.player.shield} Shield strikes for ${hit.through}.`;
  } else if (card.kind === 'spectrum') {
    const kinds = new Set([...state.elementsThisTurn, card.element]).size;
    const amount = value + kinds * 3;
    const hit = hitOnce(amount);
    state.damageDealt += hit.through;
    event = `${card.name} falls in ${kinds} colour${kinds > 1 ? 's' : ''} for ${hit.through}.`;
  } else if (card.kind === 'multi') {
    let total = 0;
    for (let i = 0; i < 3; i++) { const h = dealDamage(state, state.enemy, value + str + (i === 0 ? comboBonus + charmBonus : 0)); total += h.through; }
    state.damageDealt += total;
    event = `${card.name}: three strikes land for ${total} total.`;
  } else if (card.kind === 'inferno') {
    const hit = hitOnce(value);
    state.damageDealt += hit.through;
    const burnAmt = 4 + (hasRelic(state, 'cinderLens') ? 1 : 0) + (hasBoon(state, 'cinders') ? 1 : 0);
    state.enemy.burn += burnAmt;
    event = `${card.name} hits for ${hit.through} and applies ${burnAmt} Burn.`;
  } else if (card.kind === 'weaken' || card.kind === 'frost') {
    const hit = hitOnce(value);
    state.damageDealt += hit.through;
    const weak = card.kind === 'frost' ? 5 : 3;
    state.weakened += weak;
    event = `${card.name} hits for ${hit.through}. Foe weakened by ${weak}.`;
  } else if (card.kind === 'guard') {
    state.player.shield += value;
    state.fx.push({ side:'player', text:`+${value} Shield`, kind:'shield' });
    event = `${card.name}: +${value} Shield.`;
  } else if (card.kind === 'guardDraw') {
    state.player.shield += value;
    state.fx.push({ side:'player', text:`+${value} Shield`, kind:'shield' });
    drawCards(state, 1);
    event = `${card.name}: +${value} Shield, draw 1.`;
  } else if (card.kind === 'retain') {
    state.player.shield += value;
    state.retainHand = true;
    state.fx.push({ side:'player', text:`+${value} Shield · Retain`, kind:'shield' });
    event = `${card.name}: +${value} Shield. You will retain your hand this turn.`;
  } else if (card.kind === 'draw') {
    drawCards(state, value);
    event = `${card.name}: draw ${value}.`;
  } else if (card.kind === 'discardDraw') {
    let discarded = null;
    if (state.hand.length) {
      const at = Math.floor(state.rng() * state.hand.length);
      discarded = state.hand.splice(at, 1)[0];
      state.discard.push(discarded);
    }
    drawCards(state, value);
    event = discarded
      ? `${card.name}: discard ${CARDS[discarded].name}, draw ${value}.`
      : `${card.name}: nothing to discard, draw ${value}.`;
  } else if (card.kind === 'echo') {
    const prev = state.lastPlayed ? CARDS[state.lastPlayed] : null; // lastPlayed updates after applyEffect
    if (!prev || prev.kind === 'echo' || depth > 0) {
      const hit = hitOnce(5);
      state.damageDealt += hit.through;
      event = `${card.name} finds no echo and strikes for ${hit.through} instead.`;
    } else {
      event = `${card.name} echoes ${prev.name}! ` + applyEffect(state, prev, bonuses, depth + 1);
    }
  } else if (card.kind === 'heal') {
    const healed = Math.min(value + (hasRelic(state, 'moonChalice') ? 3 : 0) + (hasBoon(state, 'mending') ? 2 : 0), state.player.maxHp - state.player.hp);
    state.player.hp += healed;
    state.player.shield += 5;
    state.fx.push({ side:'player', text:`+${healed} HP`, kind:'heal' });
    event = `${card.name}: heal ${healed}, +5 Shield.`;
  } else if (card.kind === 'burn') {
    state.enemy.burn += value + (hasRelic(state, 'cinderLens') ? 1 : 0) + (hasBoon(state, 'cinders') ? 1 : 0);
    state.fx.push({ side:'enemy', text:`Burn ${state.enemy.burn}`, kind:'burn' });
    event = `${card.name}: Foe gains ${value} Burn.`;
  } else if (card.kind === 'poison') {
    const amount = value + (hasRelic(state, 'thornIdol') ? 1 : 0) + (hasBoon(state, 'venom') ? 1 : 0);
    state.enemy.poison += amount;
    state.fx.push({ side:'enemy', text:`Poison ${state.enemy.poison}`, kind:'poison' });
    event = `${card.name}: Foe gains ${amount} Poison — it never fades.`;
  } else if (card.kind === 'energy') {
    state.energy += 1;
    drawCards(state, 1);
    event = `${card.name}: +1 Energy, draw 1.`;
  } else if (card.kind === 'power') {
    state.player.strength += value;
    state.fx.push({ side:'player', text:`Strength ${state.player.strength}`, kind:'power' });
    event = `${card.name}: +${value} Strength. Every damage card hits harder.`;
  } else if (card.kind === 'phoenix') {
    const healed = Math.min(value + (hasRelic(state, 'moonChalice') ? 3 : 0) + (hasBoon(state, 'mending') ? 2 : 0), state.player.maxHp - state.player.hp);
    state.player.hp += healed;
    state.energy += 1;
    drawCards(state, 1);
    state.fx.push({ side:'player', text:`+${healed} HP`, kind:'heal' });
    event = `${card.name}: heal ${healed}, +1 Energy, draw 1.`;
  }
  return event;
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
  if (card.kind === 'exhaust') state.exhausted.push(id);
  else state.discard.push(id);
  state.played += 1;
  state.fx = [];

  const sameElement = state.lastElement === card.element;
  state.combo = sameElement ? state.combo + 1 : 0;
  state.maxCombo = Math.max(state.maxCombo, state.combo);
  if (state.combo >= 3) unlock(state, 'combo4');
  const damaging = DAMAGING.includes(card.kind);
  const comboBonus = state.combo >= 1 && damaging
    ? state.combo * (2 + (hasRelic(state, 'ashCrown') ? 1 : 0) + (hasBoon(state, 'chains') ? 1 : 0)) : 0;
  const charmBonus = damaging && card.element === 'ember' && hasRelic(state, 'emberCharm') && !state.firstEmberUsed ? 3 : 0;
  if (card.element === 'ember') state.firstEmberUsed = true;
  const quillBonus = damaging && hasRelic(state, 'cometQuill') && !state.firstDamageUsed ? 2 : 0;
  if (damaging) state.firstDamageUsed = true;
  const weakBonus = damaging ? weaknessBonus(state, card) : 0;
  if (weakBonus) {
    state.weakHitThisTurn = true;
    state.weaknessHits += 1;
    if (state.weaknessHits >= 5) unlock(state, 'weakPoint');
  }
  const str = damaging ? state.player.strength + quillBonus + weakBonus : 0;

  const hpBefore = state.enemy.hp + state.enemy.shield;
  let event = applyEffect(state, card, { comboBonus, str, charmBonus });
  if (damaging && state.intent && state.intent.kind === 'charge' && !state.interrupted) {
    state.chargeDamage += Math.max(0, hpBefore - (state.enemy.hp + state.enemy.shield));
    if (state.chargeDamage >= 15) {
      state.interrupted = true; state.interrupts += 1; unlock(state, 'interrupt');
      event += ' INTERRUPT! Its charged strike is broken (halved).';
    }
  }
  if (weakBonus) event += ` Weakness hit +${weakBonus}!`;
  if (comboBonus) event += ` Element combo +${comboBonus}!`;
  if (!state.elementsThisTurn.includes(card.element)) state.elementsThisTurn.push(card.element);
  if (state.elementsThisTurn.length >= 4) unlock(state, 'spectrumTurn');
  state.prevPlayed = state.lastPlayed;
  state.lastPlayed = id;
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
    const hit = dealDamage(state, state.enemy, state.enemy.burn + (hasRelic(state, 'cinderLens') ? 1 : 0), 'burn');
    state.enemy.burn = Math.max(0, state.enemy.burn - 1);
    events.push(`Burn ticks for ${hit.through} on your foe.`);
    if (checkEnd(state)) { state.message = events.join(' '); return events; }
  }
  if (state.enemy.poison > 0) {
    const hit = dealDamage(state, state.enemy, state.enemy.poison + (hasRelic(state, 'thornIdol') ? 2 : 0), 'poison');
    events.push(`Poison ticks for ${hit.through} on your foe.`);
    if (checkEnd(state)) { state.message = events.join(' '); return events; }
  }
  if (state.player.burn > 0) {
    const hit = dealDamage(state, state.player, state.player.burn, 'burn');
    state.player.burn = Math.max(0, state.player.burn - 1);
    events.push(`Your Burn ticks for ${hit.through}.`);
    if (checkEnd(state)) { state.message = events.join(' '); return events; }
  }

  const intent = state.intent;
  const wardCut = state.enemy.variant === 'warden' && hasRelic(state, 'wardenKey') ? 2 : 0;
  if (['attack','hex','drain','curse','nova'].includes(intent.kind)) {
    if (intent.kind === 'nova') {
      const shattered = Math.floor(state.player.shield / 2);
      state.player.shield -= shattered;
      if (shattered) events.push(`Thorn Nova shatters ${shattered} of your Shield!`);
    }
    let amount = Math.max(0, intent.value - state.weakened - wardCut);
    if (state.interrupted) { amount = Math.floor(amount / 2); state.interrupted = false; events.push('The broken charge lands at half strength.'); }
    const shieldBefore = state.player.shield;
    const hit = dealDamage(state, state.player, amount);
    if (amount > 0 && hit.through === 0 && shieldBefore >= amount) {
      state.perfectGuards += 1; state.guardEnergy = 1;
      if (state.perfectGuards >= 3) unlock(state, 'perfectGuard');
      events.push('PERFECT GUARD! Fully blocked — +1 Energy next turn.');
    } else if (hit.through >= 12) {
      state.enemy.power += 1;
      events.push('EXPOSED! A heavy unblocked hit — your foe grows stronger (+1 power). Guard the intent!');
    }
    events.push(`${state.enemy.name}: ${intent.label} — you take ${hit.through}${hit.blocked ? ` (${hit.blocked} blocked)` : ''}.`);
    if (intent.kind === 'hex') { state.player.burn += 2; events.push('You gain 2 Burn.'); }
    if (intent.kind === 'nova') { state.player.burn += 3; events.push('You gain 3 Burn.'); }
    if (intent.kind === 'curse') { state.player.curse += 1; events.push('Cursed: next turn loses 1 Energy.'); }
    if (intent.kind === 'drain' && hit.through > 0) {
      const healed = Math.min(hit.through, state.enemy.maxHp - state.enemy.hp);
      state.enemy.hp += healed;
      if (healed) events.push(`Your foe saps ${healed} HP back.`);
    }
  } else if (intent.kind === 'flurry') {
    let total = 0, blocked = 0;
    for (let i = 0; i < 3; i++) {
      const amount = Math.max(0, intent.value - (i === 0 ? state.weakened + wardCut : 0));
      const hit = dealDamage(state, state.player, amount);
      total += hit.through; blocked += hit.blocked;
    }
    events.push(`${state.enemy.name}: ${intent.label} — you take ${total}${blocked ? ` (${blocked} blocked)` : ''}.`);
    if (total === 0 && blocked > 0) {
      state.perfectGuards += 1; state.guardEnergy = 1;
      if (state.perfectGuards >= 3) unlock(state, 'perfectGuard');
      events.push('PERFECT GUARD! Fully blocked — +1 Energy next turn.');
    } else if (total >= 12) {
      state.enemy.power += 1;
      events.push('EXPOSED! A heavy unblocked flurry — your foe grows stronger (+1 power).');
    }
  } else if (intent.kind === 'guard') {
    state.enemy.shield += intent.value;
    events.push(`Foe raises a guard: +${intent.value} Shield.`);
  } else if (intent.kind === 'summon') {
    state.enemy.shield += intent.value;
    state.enemy.power += 1;
    events.push(`A briar imp crawls from the hedge: foe +${intent.value} Shield and grows stronger.`);
  } else if (intent.kind === 'charge') {
    events.push('Your foe charges a heavy strike. Guard up!');
  }
  state.weakened = 0;
  if (checkEnd(state)) { state.message = events.join(' '); return events; }

  if (state.retainHand) {
    events.push('You retain your hand.');
    state.retainHand = false;
  } else {
    state.discard.push(...state.hand);
    state.hand = [];
  }
  state.turn += 1;
  state.maxEnergy = state.turn >= 3 ? 4 : 3;
  state.energy = Math.max(1, state.maxEnergy - state.player.curse + (state.guardEnergy || 0)
    + (hasRelic(state, 'tideHourglass') && state.turn % 3 === 0 ? 1 : 0));
  state.guardEnergy = 0; state.weakHitThisTurn = false; state.chargeDamage = 0;
  if (hasRelic(state, 'moonDial')) {
    state.player.shield += 4;
    events.push('The Moon Dial turns: +4 Shield.');
  }
  if (state.player.curse) events.push(`The curse bites: Energy ${state.energy}/${state.maxEnergy} this turn.`);
  state.player.curse = 0;
  if (!hasRelic(state, 'glacierHeart')) state.player.shield = 0; // Shield expires: guard on the intent turn, not early
  state.enemy.handSize = 4 + (state.turn % 3);
  state.intent = intentForTurn(state.turn, state.enraged, state.enemy.power, state.enemy.cycle);
  state.lastElement = null;
  state.combo = 0;
  state.firstEmberUsed = false;
  state.firstDamageUsed = false;
  state.elementsThisTurn = [];
  drawCards(state, 5);
  state.message = events.join(' ') || 'A new turn. Your foe waits.';
  state.log.push(...events);
  return events;
}

export function score(state) {
  const base = state.damageDealt * 10 + state.played * 5 + state.maxCombo * 40 + state.cleared * 400
    + state.relics.length * 150 + (state.boons ? state.boons.length * 80 : 0)
    + state.gold * 2 + state.achievements.length * 120
    + (state.perfectGuards || 0) * 90 + (state.interrupts || 0) * 120 + (state.weaknessHits || 0) * 25;
  const winBonus = state.screen === 'win' ? 800 + state.player.hp * 15 : 0;
  const speedBonus = state.screen === 'win' ? Math.max(0, (12 - state.turn) * 25) : 0;
  const diff = DIFFICULTIES[state.difficulty] || DIFFICULTIES.standard;
  const dailyBonus = state.screen === 'win' && state.daily
    ? 300 + (state.dailyModifier === 'glassTower' ? 600 : 0) : 0;
  return Math.round((base + winBonus + speedBonus + dailyBonus)
    * diff.scoreMult * rankByNumber(state.rank || 0).scoreMult);
}
