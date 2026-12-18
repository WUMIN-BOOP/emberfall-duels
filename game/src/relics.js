// Relics for Emberfall Duels v4: ten original passive treasures found
// in tower vaults, won from elites, or bought from the peddler.
// Every effect is wired into the engine — the icon bar on the battle
// table is a real build, not decoration.

export const RELICS = {
  emberCharm: { id:'emberCharm', icon:'▲', name:'Ember Charm',
    text:'Your first Ember card each turn deals +3 damage.' },
  tidePearl: { id:'tidePearl', icon:'●', name:'Tide Pearl',
    text:'Start every duel with 8 Shield.' },
  thornIdol: { id:'thornIdol', icon:'◆', name:'Thorn Idol',
    text:'Poison you apply is +1, and Poison ticks for +2.' },
  starCompass: { id:'starCompass', icon:'✦', name:'Star Compass',
    text:'Draw 1 extra card on the first turn of each duel.' },
  ashCrown: { id:'ashCrown', icon:'♛', name:'Ash Crown',
    text:'Element combo bonus is +1 more per combo level.' },
  moonChalice: { id:'moonChalice', icon:'☾', name:'Moon Chalice',
    text:'Healing effects restore +3 HP. Rest shrines mend +6 more.' },
  briarBoots: { id:'briarBoots', icon:'♞', name:'Briar Boots',
    text:'Gain +1 Energy on the first turn of each duel.' },
  gildedSeed: { id:'gildedSeed', icon:'◎', name:'Gilded Seed',
    text:'Duels pay +20 gold. The peddler charges you 15 less.' },
  phoenixFeather: { id:'phoenixFeather', icon:'✿', name:'Phoenix Feather',
    text:'Once per run, death instead leaves you at 10 HP.' },
  wardenKey: { id:'wardenKey', icon:'⚷', name:'Warden\'s Key',
    text:'Gain +1 Strength. The Warden\'s attacks deal 2 less.' },
};

export const RELIC_POOL = Object.keys(RELICS);

export function relicById(id) { return RELICS[id]; }
export function hasRelic(state, id) { return state.relics.includes(id); }

// Two unowned relics to choose between (vaults, elites).
export function rollRelicChoices(state, shuffleFn) {
  const unowned = RELIC_POOL.filter(id => !state.relics.includes(id));
  return shuffleFn(unowned, state.rng).slice(0, 2);
}
