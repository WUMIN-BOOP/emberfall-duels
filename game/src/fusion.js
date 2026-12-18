// Card fusion for Emberfall Duels v6: at a rest shrine, fuse two
// specific cards from your deck into one legendary card that can be
// obtained no other way. Six original recipes; the fused card joins
// the deck and both ingredients are consumed. The Star Anvil relic
// makes fused cards arrive already forge-upgraded.

export const FUSIONS = [
  { a:'wildfire',   b:'eclipse',       result:'umbralCrown' },
  { a:'moonwell',   b:'thornCrown',    result:'verdantMoon' },
  { a:'emberHeart', b:'phoenixGrace',  result:'phoenixHeart' },
  { a:'aegisWave',  b:'thornAegis',    result:'twinAegis' },
  { a:'prismFall',  b:'constellation', result:'spectrumCrown' },
  { a:'seedOfRuin', b:'supernova',     result:'worldseed' },
];

export const FUSION_RESULTS = FUSIONS.map(f => f.result);

// The recipe for two card ids, in either order, or null.
export function findFusion(a, b) {
  return FUSIONS.find(f => (f.a === a && f.b === b) || (f.a === b && f.b === a)) || null;
}

// Recipes whose both ingredients are currently in the deck.
export function availableFusions(deck) {
  return FUSIONS.filter(f => deck.includes(f.a) && deck.includes(f.b));
}
