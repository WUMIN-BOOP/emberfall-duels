// Relics for Emberfall Duels v8: twenty-four original passive treasures found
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
  cinderLens: { id:'cinderLens', icon:'◎', name:'Cinder Lens',
    text:'Burn you apply is +1, and Burn ticks for +1.' },
  glacierHeart: { id:'glacierHeart', icon:'●', name:'Glacier Heart',
    text:'Start duels with +5 Shield. Your Shield never decays.' },
  venomVial: { id:'venomVial', icon:'◆', name:'Venom Vial',
    text:'Every foe starts the duel with 3 Poison.' },
  cometQuill: { id:'cometQuill', icon:'✧', name:'Comet Quill',
    text:'Your first damaging card each turn deals +2 damage.' },
  ironBriar: { id:'ironBriar', icon:'♜', name:'Iron Briar',
    text:'Gain +6 Max HP and heal 6 HP.' },
  starforge: { id:'starforge', icon:'✦', name:'Starforge Hammer',
    text:'Forged card upgrades grant +1 extra value per level.' },
  solarSigil: { id:'solarSigil', icon:'☀', name:'Solar Sigil',
    text:'Weakness hits deal +3 more bonus damage.' },
  moonDial: { id:'moonDial', icon:'☾', name:'Moon Dial',
    text:'Gain 4 Shield at the start of every turn.' },
  tideHourglass: { id:'tideHourglass', icon:'●', name:'Tide Hourglass',
    text:'Gain +1 Energy on every third turn of a duel.' },
  starAnvil: { id:'starAnvil', icon:'✧', name:'Star Anvil',
    text:'Cards you fuse at shrines arrive forge-upgraded +1.' },
  dawnBell: { id:'dawnBell', icon:'☀', name:'Dawn Bell',
    text:'Gain +1 Energy on the first turn of each duel.' },
  tideCrown: { id:'tideCrown', icon:'♛', name:'Tide Crown',
    text:'Start every duel with +12 Shield.' },
  thornHeart: { id:'thornHeart', icon:'♥', name:'Thorn Heart',
    text:'Heal 6 HP after every duel you win.' },
  starLedger: { id:'starLedger', icon:'✦', name:'Star Ledger',
    text:'Duels pay +15 gold.' },
};

export const RELIC_POOL = Object.keys(RELICS);

export function relicById(id) { return RELICS[id]; }
export function hasRelic(state, id) { return state.relics.includes(id); }

// Two unowned relics to choose between (vaults, elites).
export function rollRelicChoices(state, shuffleFn) {
  const unowned = RELIC_POOL.filter(id => !state.relics.includes(id));
  return shuffleFn(unowned, state.rng).slice(0, 2);
}
