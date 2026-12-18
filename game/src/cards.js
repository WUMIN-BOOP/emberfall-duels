// Card definitions for Emberfall Duels v4. Four elements, told apart by
// colour, shape and painted SVG art: Ember, Tide, Thorn and Star.
// 30 unique cards: a 24-card starting deck plus a reward pool drafted
// while climbing the Thorn Tower (map, relics, shop — see map.js).

export const ELEMENTS = {
  ember: { label: 'Ember', glyph: '▲', className: 'el-ember' },
  tide: { label: 'Tide', glyph: '●', className: 'el-tide' },
  thorn: { label: 'Thorn', glyph: '◆', className: 'el-thorn' },
  star: { label: 'Star', glyph: '✦', className: 'el-star' },
};

// kind: damage | multi | guard | draw | heal | burn | poison | weaken |
//       frost | energy | surge | guardDraw | power | inferno | phoenix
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
  ashVolley: { id:'ashVolley', name:'Ash Volley', element:'ember', cost:2, value:3, kind:'multi', rarity:'Rare', art:'emberrain',
    text:'Deal 3 damage 3 times.', flavor:'A handful of sky, thrown back.' },
  emberWard: { id:'emberWard', name:'Ember Ward', element:'ember', cost:1, value:7, kind:'guardDraw', rarity:'Common', art:'flame',
    text:'Gain 7 Shield. Draw 1 card.', flavor:'Warmth, held at arm\'s length.' },
  riptide: { id:'riptide', name:'Riptide', element:'tide', cost:2, value:7, kind:'frost', rarity:'Rare', art:'surge',
    text:'Deal 7 damage. Foe next attack deals 5 less.', flavor:'The stairwell floods. Mind your footing.' },
  briarSnare: { id:'briarSnare', name:'Briar Snare', element:'thorn', cost:2, value:8, kind:'weaken', rarity:'Rare', art:'whip',
    text:'Deal 8 damage. Foe next attack deals 3 less.', flavor:'Every step up costs a little blood.' },
  novaPrayer: { id:'novaPrayer', name:'Nova Prayer', element:'star', cost:2, value:9, kind:'heal', rarity:'Epic', art:'eclipse',
    text:'Heal 9 HP and gain 5 Shield.', flavor:'Answered, briefly, in light.' },
  starSpear: { id:'starSpear', name:'Star Spear', element:'star', cost:2, value:13, kind:'damage', rarity:'Rare', art:'meteor',
    text:'Deal 13 damage.', flavor:'Forged from a falling argument.' },
};

// Cards offered as draft rewards, shrine study and peddler stock.
export const REWARD_POOL = [
  'wildfire','emberRain','tidalSurge','moonwell','thornCrown','eclipse',
  'inferno','starfall','emberSurge','phoenixGrace','emberHeart','cometBarrage',
  'ashVolley','emberWard','riptide','briarSnare','novaPrayer','starSpear',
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
