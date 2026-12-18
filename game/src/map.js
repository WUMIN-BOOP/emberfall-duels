// The Thorn Tower map for Emberfall Duels v8: a branching climb.
// Seven floors, twenty-two nodes — battles against twelve different foes,
// elites, rest shrines, treasure vaults, a peddler's shop and a
// whispering event door — ending at the Thorn Warden on the moonlit
// roof. The player picks a route; HP, deck, relics and gold carry
// along it. Pure data + reachability, no DOM.

export const NODE_TYPES = {
  battle:   { icon:'⚔', label:'Battle',   blurb:'A briar foe bars the stair.' },
  elite:    { icon:'♞', label:'Elite',    blurb:'A champion. Richer spoils, sharper thorns.' },
  rest:     { icon:'☾', label:'Rest shrine', blurb:'Mend wounds, or hone your strength.' },
  treasure: { icon:'✦', label:'Treasure vault', blurb:'Choose one relic from the hoard.' },
  shop:     { icon:'◎', label:'Peddler',  blurb:'Spend gold on cards, a relic, mending — or card removal.' },
  event:    { icon:'?', label:'Event',    blurb:'A whispering door. Every gift has a price.' },
  boss:     { icon:'♜', label:'The Thorn Warden', blurb:'Lord of the briar, waiting on the roof.' },
};

// x/y are percentages on the tower face (y grows downward for layout).
export const MAP_NODES = [
  { id:'a', floor:1, type:'battle',   x:50, y:90, name:'Gate of Thorns',    foe:'sprite' },
  { id:'b', floor:2, type:'battle',   x:24, y:77, name:'Ashen Stair',       foe:'acolyte' },
  { id:'c', floor:2, type:'rest',     x:50, y:77, name:'Moon Shrine' },
  { id:'d', floor:2, type:'treasure', x:76, y:77, name:'Root Vault' },
  { id:'e', floor:3, type:'elite',    x:16, y:64, name:'Knight\'s Landing', foe:'knight' },
  { id:'f', floor:3, type:'shop',     x:39, y:64, name:'Peddler\'s Nook' },
  { id:'g', floor:3, type:'battle',   x:62, y:64, name:'Venom Gallery',     foe:'hexweaver' },
  { id:'m', floor:3, type:'battle',   x:85, y:64, name:'Revenant\'s Crypt', foe:'revenant' },
  { id:'h', floor:4, type:'rest',     x:16, y:51, name:'Ember Hearth' },
  { id:'i', floor:4, type:'treasure', x:39, y:51, name:'Crown Vault' },
  { id:'l', floor:4, type:'event',    x:62, y:51, name:'Whispering Door' },
  { id:'j', floor:4, type:'elite',    x:85, y:51, name:'Mirror Balcony',    foe:'duelist' },
  { id:'n', floor:5, type:'battle',   x:16, y:38, name:'Oracle\'s Observatory', foe:'oracle' },
  { id:'o', floor:5, type:'rest',     x:38, y:38, name:'Star Shrine' },
  { id:'p', floor:5, type:'event',    x:62, y:38, name:'Second Whispering Door' },
  { id:'u', floor:5, type:'battle',   x:85, y:38, name:'Serpent\'s Coil',       foe:'serpent' },
  { id:'q', floor:6, type:'elite',    x:16, y:24, name:'Chimera\'s Roost', foe:'chimera' },
  { id:'r', floor:6, type:'elite',    x:38, y:24, name:'Wraith\'s Gallery', foe:'wraith' },
  { id:'w', floor:6, type:'treasure', x:50, y:24, name:'Ember Vault' },
  { id:'s', floor:6, type:'rest',     x:62, y:24, name:'Last Hearth' },
  { id:'v', floor:6, type:'elite',    x:85, y:24, name:'Gargoyle Perch',        foe:'gargoyle' },
  { id:'k', floor:7, type:'boss',     x:50, y:9,  name:'Moonlit Roof',      foe:'warden' },
];

export const MAP_EDGES = {
  a:['b','c','d'],
  b:['e','f'], c:['e','f','g'], d:['f','g','m'],
  e:['h','i'], f:['h','i','l'], g:['i','l','j'], m:['l','j'],
  h:['n','o'], i:['n','o','p'], l:['o','p','u'], j:['p','u'],
  n:['q','r','w'], o:['q','r','w','s'], p:['r','w','s','v'], u:['w','s','v'],
  q:['k'], r:['k'], w:['k'], s:['k'], v:['k'], k:[],
};

export function nodeById(id) { return MAP_NODES.find(n => n.id === id); }

export function newMap() {
  return { current:null, visited:[], available:['a'], cleared:0 };
}

// After finishing the current node, the routes onward open up.
export function advanceMap(map) {
  if (map.current && !map.visited.includes(map.current)) {
    map.visited.push(map.current);
    map.cleared = map.visited.length;
  }
  map.available = map.current ? [...(MAP_EDGES[map.current] || [])] : ['a'];
  return map.available;
}

export function floorLabel(node) {
  return node ? `Floor ${node.floor}/7 · ${node.name}` : 'The Thorn Tower';
}
