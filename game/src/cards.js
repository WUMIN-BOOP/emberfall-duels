// Card definitions for Emberfall Duels v5. Four elements, told apart by
// colour, shape and painted SVG art: Ember, Tide, Thorn and Star.
// 48 unique cards: a 24-card starting deck plus a 36-card reward pool
// drafted while climbing the Thorn Tower (map, relics, shop, events).
// v5 mechanics: discardDraw (discard 1, draw 2), echo (repeat the last
// card you played), shieldStrike (damage = your Shield + value),
// retain (shield + keep your hand), exhaust (huge, then gone for the
// duel) and spectrum (+3 per element type played this turn).

export const ELEMENTS = {
  ember: { label: 'Ember', glyph: '▲', className: 'el-ember' },
  tide: { label: 'Tide', glyph: '●', className: 'el-tide' },
  thorn: { label: 'Thorn', glyph: '◆', className: 'el-thorn' },
  star: { label: 'Star', glyph: '✦', className: 'el-star' },
};

// kind: damage | multi | guard | draw | heal | burn | poison | weaken |
//       frost | energy | surge | guardDraw | power | inferno | phoenix |
//       discardDraw | echo | shieldStrike | retain | exhaust | spectrum
export const CARDS = {
  sparkSlash: { id:'sparkSlash', name:'Spark Slash', element:'ember', cost:1, value:6, kind:'damage', rarity:'Common', art:'slash',
    text:'Deal 6 damage.', flavor:'First light, last warning.' },
  cinderArc: { id:'cinderArc', name:'Cinder Arc', element:'ember', cost:2, value:11, kind:'damage', rarity:'Rare', art:'arc',
    text:'Deal 11 damage.', flavor:'It lands where the ash already fell.' },
  kindle: { id:'kindle', name:'Kindle', element:'ember', cost:1, value:3, kind:'burn', rarity:'Common', art:'flame',
    text:'Apply 3 Burn. Burn ticks each Warden turn.', flavor:'Small fire, patient fire.' },
  emberSurge: { id:'emberSurge', name:'Ember Surge', element:'ember', cost:2, value:8, kind:'surge', rarity:'Epic', art:'volcano',
    text:'Deal 8 damage. If your last card was Ember, deal 7 more.', flavor:'Fire remembers fire.' },
  inferno: { id:'inferno', name:'Inferno Bloom', element:'ember', cost:3, value:9, kind:'inferno', rarity:'Epic', art:'inferno',
    text:'Deal 9 damage and apply 4 Burn.', flavor:'The garden burns beautifully.' },
  tideGuard: { id:'tideGuard', name:'Tide Guard', element:'tide', cost:1, value:8, kind:'guard', rarity:'Common', art:'wave',
    text:'Gain 8 Shield.', flavor:'The river says: not yet.' },
  deepCurrent: { id:'deepCurrent', name:'Deep Current', element:'tide', cost:1, value:2, kind:'draw', rarity:'Common', art:'current',
    text:'Draw 2 cards.', flavor:'What the water carries, it returns.' },
  stillWater: { id:'stillWater', name:'Still Water', element:'tide', cost:2, value:7, kind:'heal', rarity:'Rare', art:'moonwater',
    text:'Heal 7 HP and gain 5 Shield.', flavor:'Breathe. The duel can wait one breath.' },
  frostbite: { id:'frostbite', name:'Frostbite', element:'tide', cost:1, value:4, kind:'frost', rarity:'Rare', art:'frost',
    text:'Deal 4 damage. Warden next attack deals 5 less.', flavor:'Cold hands, colder welcome.' },
  thornLash: { id:'thornLash', name:'Thorn Lash', element:'thorn', cost:1, value:5, kind:'weaken', rarity:'Common', art:'whip',
    text:'Deal 5 damage. Warden next attack deals 3 less.', flavor:'Every hedge keeps a secret.' },
  briarWall: { id:'briarWall', name:'Briar Wall', element:'thorn', cost:2, value:13, kind:'guard', rarity:'Rare', art:'briar',
    text:'Gain 13 Shield.', flavor:'Grow the door shut.' },
  venomBloom: { id:'venomBloom', name:'Venom Bloom', element:'thorn', cost:1, value:3, kind:'poison', rarity:'Rare', art:'venom',
    text:'Apply 3 Poison. Poison never fades.', flavor:'Sweet petals, bitter root.' },
  starfall: { id:'starfall', name:'Starfall', element:'star', cost:3, value:17, kind:'damage', rarity:'Epic', art:'meteor',
    text:'Deal 17 damage.', flavor:'The sky keeps one bright argument.' },
  cometBarrage: { id:'cometBarrage', name:'Comet Barrage', element:'star', cost:2, value:4, kind:'multi', rarity:'Rare', art:'comet',
    text:'Deal 4 damage 3 times.', flavor:'One comet is a wish. Three is a verdict.' },
  secondWind: { id:'secondWind', name:'Second Wind', element:'star', cost:0, value:1, kind:'energy', rarity:'Rare', art:'wind',
    text:'Gain 1 Energy and draw 1 card.', flavor:'Again — but brighter.' },
  moonlitStep: { id:'moonlitStep', name:'Moonlit Step', element:'star', cost:1, value:5, kind:'guardDraw', rarity:'Common', art:'moonstep',
    text:'Gain 5 Shield. Draw 1 card.', flavor:'Be elsewhere, gracefully.' },
  emberHeart: { id:'emberHeart', name:'Ember Heart', element:'ember', cost:1, value:2, kind:'power', rarity:'Epic', art:'heart',
    text:'Gain 2 Strength. Your damage cards deal +2.', flavor:'It beats louder every turn.' },
  phoenixGrace: { id:'phoenixGrace', name:'Phoenix Grace', element:'star', cost:2, value:5, kind:'phoenix', rarity:'Epic', art:'phoenix',
    text:'Heal 5 HP, gain 1 Energy, draw 1 card.', flavor:'Ashes are just a beginning.' },
  // --- v3 reward-pool cards: drafted between duels, never in the start deck
  wildfire: { id:'wildfire', name:'Wildfire Crown', element:'ember', cost:3, value:12, kind:'inferno', rarity:'Epic', art:'wildfire',
    text:'Deal 12 damage and apply 4 Burn.', flavor:'Wear the fire. Rule the ash.' },
  emberRain: { id:'emberRain', name:'Ember Rain', element:'ember', cost:2, value:3, kind:'multi', rarity:'Rare', art:'emberrain',
    text:'Deal 3 damage 3 times.', flavor:'The sky is falling, politely.' },
  tidalSurge: { id:'tidalSurge', name:'Tidal Surge', element:'tide', cost:1, value:9, kind:'guardDraw', rarity:'Rare', art:'surge',
    text:'Gain 9 Shield. Draw 1 card.', flavor:'The tide always answers.' },
  moonwell: { id:'moonwell', name:'Moonwell', element:'tide', cost:2, value:10, kind:'heal', rarity:'Epic', art:'moonwell',
    text:'Heal 10 HP and gain 5 Shield.', flavor:'Drink deep. Duel on.' },
  thornCrown: { id:'thornCrown', name:'Thorn Crown', element:'thorn', cost:1, value:2, kind:'power', rarity:'Epic', art:'crown',
    text:'Gain 2 Strength. Your damage cards deal +2.', flavor:'It fits. It pricks. It rules.' },
  eclipse: { id:'eclipse', name:'Eclipse', element:'star', cost:3, value:6, kind:'multi', rarity:'Epic', art:'eclipse',
    text:'Deal 6 damage 3 times.', flavor:'For one breath, the moon wins.' },
  // --- v4 tower-pool cards: drafted, bought, or studied at shrines
  ashVolley: { id:'ashVolley', name:'Ash Volley', element:'ember', cost:2, value:3, kind:'multi', rarity:'Rare', art:'ashvolley',
    text:'Deal 3 damage 3 times.', flavor:'A handful of sky, thrown back.' },
  emberWard: { id:'emberWard', name:'Ember Ward', element:'ember', cost:1, value:7, kind:'guardDraw', rarity:'Common', art:'emberward',
    text:'Gain 7 Shield. Draw 1 card.', flavor:'Warmth, held at arm\'s length.' },
  riptide: { id:'riptide', name:'Riptide', element:'tide', cost:2, value:7, kind:'frost', rarity:'Rare', art:'riptide',
    text:'Deal 7 damage. Foe next attack deals 5 less.', flavor:'The stairwell floods. Mind your footing.' },
  briarSnare: { id:'briarSnare', name:'Briar Snare', element:'thorn', cost:2, value:8, kind:'weaken', rarity:'Rare', art:'snare',
    text:'Deal 8 damage. Foe next attack deals 3 less.', flavor:'Every step up costs a little blood.' },
  novaPrayer: { id:'novaPrayer', name:'Nova Prayer', element:'star', cost:2, value:9, kind:'heal', rarity:'Epic', art:'novaprayer',
    text:'Heal 9 HP and gain 5 Shield.', flavor:'Answered, briefly, in light.' },
  starSpear: { id:'starSpear', name:'Star Spear', element:'star', cost:2, value:13, kind:'damage', rarity:'Rare', art:'starspear',
    text:'Deal 13 damage.', flavor:'Forged from a falling argument.' },
  // --- v5 tower-pool cards: six new mechanics, drafted/bought/studied
  ashPact: { id:'ashPact', name:'Ash Pact', element:'ember', cost:1, value:2, kind:'discardDraw', rarity:'Rare', art:'pact',
    text:'Discard 1 random card. Draw 2 cards.', flavor:'Trade a memory for two futures.' },
  cinderNova: { id:'cinderNova', name:'Cinder Nova', element:'ember', cost:2, value:16, kind:'exhaust', rarity:'Epic', art:'cindernova',
    text:'Deal 16 damage. Exhaust — gone for this duel.', flavor:'It only happens once. Make it count.' },
  magmaMaul: { id:'magmaMaul', name:'Magma Maul', element:'ember', cost:2, value:12, kind:'damage', rarity:'Rare', art:'maul',
    text:'Deal 12 damage.', flavor:'The mountain, swung by hand.' },
  wildKindling: { id:'wildKindling', name:'Wild Kindling', element:'ember', cost:0, value:2, kind:'burn', rarity:'Common', art:'kindling',
    text:'Apply 2 Burn. Burn ticks each foe turn.', flavor:'Free fire is still fire.' },
  aegisWave: { id:'aegisWave', name:'Aegis Wave', element:'tide', cost:2, value:4, kind:'shieldStrike', rarity:'Rare', art:'aegis',
    text:'Deal damage equal to your Shield + 4.', flavor:'The wall learns to punch.' },
  frozenMirror: { id:'frozenMirror', name:'Frozen Mirror', element:'tide', cost:1, value:0, kind:'echo', rarity:'Epic', art:'mirror',
    text:'Repeat the last card you played this duel.', flavor:'Ice remembers every shape it held.' },
  riptideWard: { id:'riptideWard', name:'Riptide Ward', element:'tide', cost:1, value:6, kind:'retain', rarity:'Rare', art:'ward',
    text:'Gain 6 Shield. Retain your hand at end of turn.', flavor:'Hold the shore. Hold everything.' },
  abyssalDraw: { id:'abyssalDraw', name:'Abyssal Draw', element:'tide', cost:2, value:3, kind:'draw', rarity:'Rare', art:'abyss',
    text:'Draw 3 cards.', flavor:'The deep gives back more than it took.' },
  glacialArmor: { id:'glacialArmor', name:'Glacial Armor', element:'tide', cost:3, value:18, kind:'guard', rarity:'Rare', art:'glacier',
    text:'Gain 18 Shield.', flavor:'Winter, worn like plate.' },
  thornAegis: { id:'thornAegis', name:'Thorn Aegis', element:'thorn', cost:2, value:2, kind:'shieldStrike', rarity:'Rare', art:'thornshield',
    text:'Deal damage equal to your Shield + 2.', flavor:'Every shield here has teeth.' },
  venomFangs: { id:'venomFangs', name:'Venom Fangs', element:'thorn', cost:2, value:5, kind:'poison', rarity:'Rare', art:'fangs',
    text:'Apply 5 Poison. Poison never fades.', flavor:'Two punctures. One promise.' },
  rootbound: { id:'rootbound', name:'Rootbound', element:'thorn', cost:1, value:5, kind:'retain', rarity:'Common', art:'roots',
    text:'Gain 5 Shield. Retain your hand at end of turn.', flavor:'Roots do not let go. Neither do you.' },
  stranglingVines: { id:'stranglingVines', name:'Strangling Vines', element:'thorn', cost:2, value:10, kind:'weaken', rarity:'Rare', art:'vines',
    text:'Deal 10 damage. Foe next attack deals 3 less.', flavor:'The hedge closes its fist.' },
  seedOfRuin: { id:'seedOfRuin', name:'Seed of Ruin', element:'thorn', cost:3, value:18, kind:'exhaust', rarity:'Epic', art:'seed',
    text:'Deal 18 damage. Exhaust — gone for this duel.', flavor:'Plant it in the Warden. Watch it bloom.' },
  prismFall: { id:'prismFall', name:'Prism Fall', element:'star', cost:2, value:6, kind:'spectrum', rarity:'Epic', art:'prism',
    text:'Deal 6 damage, +3 per element type played this turn.', flavor:'Every colour you brought, falling at once.' },
  gravityWell: { id:'gravityWell', name:'Gravity Well', element:'star', cost:2, value:9, kind:'frost', rarity:'Rare', art:'gravity',
    text:'Deal 9 damage. Foe next attack deals 5 less.', flavor:'Even thorns bow to it.' },
  supernova: { id:'supernova', name:'Supernova', element:'star', cost:3, value:22, kind:'exhaust', rarity:'Epic', art:'supernova',
    text:'Deal 22 damage. Exhaust — gone for this duel.', flavor:'A star, spending everything.' },
  constellation: { id:'constellation', name:'Constellation', element:'star', cost:1, value:4, kind:'spectrum', rarity:'Rare', art:'constellation',
    text:'Deal 4 damage, +3 per element type played this turn.', flavor:'Connect the lights. Cut along the line.' },
};

// Cards offered as draft rewards, shrine study and peddler stock.
export const REWARD_POOL = [
  'wildfire','emberRain','tidalSurge','moonwell','thornCrown','eclipse',
  'inferno','starfall','emberSurge','phoenixGrace','emberHeart','cometBarrage',
  'ashVolley','emberWard','riptide','briarSnare','novaPrayer','starSpear',
  'ashPact','cinderNova','magmaMaul','wildKindling','aegisWave','frozenMirror',
  'riptideWard','abyssalDraw','glacialArmor','thornAegis','venomFangs','rootbound',
  'stranglingVines','seedOfRuin','prismFall','gravityWell','supernova','constellation',
];

// The 24-card duelling deck the player shuffles each run.
export const DECK_RECIPE = [
  'sparkSlash','sparkSlash','sparkSlash','cinderArc','kindle','kindle',
  'emberSurge','inferno','emberHeart',
  'tideGuard','tideGuard','deepCurrent','deepCurrent','stillWater','frostbite',
  'thornLash','thornLash','briarWall','venomBloom',
  'starfall','cometBarrage','secondWind','moonlitStep','phoenixGrace',
];

export function cardById(id) { return CARDS[id]; }
