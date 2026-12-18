// Warden weaknesses for Emberfall Duels v8: every one of the twelve
// foes is weak to one element. Damaging cards of that element deal
// bonus damage — shown on the battle table and in the codex, so
// drafting toward a weakness is a real route-planning decision.
// The Solar Sigil relic and Boon of Radiance deepen the bonus.

export const WEAKNESSES = {
  sprite:    { element:'ember', text:'Dry wings catch fire easily.' },
  acolyte:   { element:'tide',  text:'Ash hates water.' },
  revenant:  { element:'star',  text:'Starlight unmakes the crypt-born.' },
  knight:    { element:'ember', text:'Hedge armour burns.' },
  hexweaver: { element:'thorn', text:'Her own web strangles her.' },
  duelist:   { element:'thorn', text:'Thorns crack the mirror.' },
  oracle:    { element:'tide',  text:'Tides drown falling stars.' },
  serpent:   { element:'star',  text:'Moon-scales split under starlight.' },
  gargoyle:  { element:'tide',  text:'Stone drinks, then cracks.' },
  chimera:   { element:'tide',  text:'Three throats, all thirsty.' },
  wraith:    { element:'star',  text:'Moonlight shows its true shape.' },
  warden:    { element:'ember', text:'The lord of the briar fears fire.' },
};

export const WEAKNESS_BONUS = 6;
export const WEAKNESS_REPEAT = 2;

export function weaknessFor(foeId) {
  return WEAKNESSES[foeId] || null;
}

// Bonus damage for a damaging card against the current foe.
export function weaknessBonus(state, card) {
  if (!state.enemy || !card) return 0;
  const weak = WEAKNESSES[state.enemy.foeId];
  if (!weak || weak.element !== card.element) return 0;
  const first = !state.weakHitThisTurn;
  return (first ? WEAKNESS_BONUS : WEAKNESS_REPEAT)
    + (state.relics && state.relics.includes('solarSigil') ? 3 : 0)
    + (state.boons && state.boons.includes('radiance') ? 2 : 0);
}
