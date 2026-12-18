// Card definitions for Emberfall Duels. Four elements, told apart by
// colour and shape as well as name: Ember (triangle), Tide (drop),
// Thorn (leaf diamond) and Star (four-point spark).

export const ELEMENTS = {
  ember: { label: 'Ember', glyph: '▲', className: 'el-ember' },
  tide: { label: 'Tide', glyph: '●', className: 'el-tide' },
  thorn: { label: 'Thorn', glyph: '◆', className: 'el-thorn' },
  star: { label: 'Star', glyph: '✦', className: 'el-star' },
};

// kind: damage | guard | draw | heal | burn | weaken | energy | surge
export const CARDS = {
  sparkSlash: {
    id: 'sparkSlash', name: 'Spark Slash', element: 'ember', cost: 1,
    value: 6, kind: 'damage', rarity: 'Common',
    text: 'Deal 6 damage.',
    flavor: 'First light, last warning.',
  },
  cinderArc: {
    id: 'cinderArc', name: 'Cinder Arc', element: 'ember', cost: 2,
    value: 10, kind: 'damage', rarity: 'Rare',
    text: 'Deal 10 damage.',
    flavor: 'It lands where the ash already fell.',
  },
  kindle: {
    id: 'kindle', name: 'Kindle', element: 'ember', cost: 1,
    value: 3, kind: 'burn', rarity: 'Common',
    text: 'Apply 3 Burn. Burn ticks at the start of the Warden turn.',
    flavor: 'Small fire, patient fire.',
  },
  tideGuard: {
    id: 'tideGuard', name: 'Tide Guard', element: 'tide', cost: 1,
    value: 7, kind: 'guard', rarity: 'Common',
    text: 'Gain 7 Shield.',
    flavor: 'The river says: not yet.',
  },
  deepCurrent: {
    id: 'deepCurrent', name: 'Deep Current', element: 'tide', cost: 1,
    value: 2, kind: 'draw', rarity: 'Common',
    text: 'Draw 2 cards.',
    flavor: 'What the water carries, it returns.',
  },
  stillWater: {
    id: 'stillWater', name: 'Still Water', element: 'tide', cost: 2,
    value: 6, kind: 'heal', rarity: 'Rare',
    text: 'Heal 6 HP and gain 4 Shield.',
    flavor: 'Breathe. The duel can wait one breath.',
  },
  thornLash: {
    id: 'thornLash', name: 'Thorn Lash', element: 'thorn', cost: 1,
    value: 5, kind: 'weaken', rarity: 'Common',
    text: 'Deal 5 damage. The Warden next attack deals 3 less.',
    flavor: 'Every hedge keeps a secret.',
  },
  briarWall: {
    id: 'briarWall', name: 'Briar Wall', element: 'thorn', cost: 2,
    value: 12, kind: 'guard', rarity: 'Rare',
    text: 'Gain 12 Shield.',
    flavor: 'Grow the door shut.',
  },
  starfall: {
    id: 'starfall', name: 'Starfall', element: 'star', cost: 3,
    value: 16, kind: 'damage', rarity: 'Epic',
    text: 'Deal 16 damage.',
    flavor: 'The sky keeps one bright argument.',
  },
  secondWind: {
    id: 'secondWind', name: 'Second Wind', element: 'star', cost: 0,
    value: 1, kind: 'energy', rarity: 'Rare',
    text: 'Gain 1 Energy and draw 1 card.',
    flavor: 'Again — but brighter.',
  },
  emberSurge: {
    id: 'emberSurge', name: 'Ember Surge', element: 'ember', cost: 2,
    value: 8, kind: 'surge', rarity: 'Epic',
    text: 'Deal 8 damage. If your last card was Ember, deal 6 more.',
    flavor: 'Fire remembers fire.',
  },
  moonlitStep: {
    id: 'moonlitStep', name: 'Moonlit Step', element: 'star', cost: 1,
    value: 4, kind: 'guardDraw', rarity: 'Common',
    text: 'Gain 4 Shield. Draw 1 card.',
    flavor: 'Be elsewhere, gracefully.',
  },
};

// The 18-card duelling deck the player shuffles each run.
export const DECK_RECIPE = [
  'sparkSlash', 'sparkSlash', 'sparkSlash',
  'cinderArc', 'kindle', 'kindle',
  'tideGuard', 'tideGuard', 'deepCurrent', 'deepCurrent', 'stillWater',
  'thornLash', 'thornLash', 'briarWall',
  'starfall', 'secondWind', 'emberSurge', 'moonlitStep',
];

export function cardById(id) {
  return CARDS[id];
}
