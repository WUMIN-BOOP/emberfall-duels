// Briar Ranks for Emberfall Duels v6: an original difficulty ladder
// above the three base difficulties. Six ranks (Unranked + I–V); each
// rank makes foes tougher and the climb leaner, and pays a bigger
// score multiplier. Picked on the title screen, shown on the table.

export const BRIAR_RANKS = [
  { rank:0, numeral:'—',   name:'Unranked',   blurb:'The tower as written',
    foeHpMult:1,    foePower:0, startGold:0,   scoreMult:1 },
  { rank:1, numeral:'I',   name:'Briar',      blurb:'Foes +6% HP · score ×1.15',
    foeHpMult:1.06, foePower:0, startGold:0,   scoreMult:1.15 },
  { rank:2, numeral:'II',  name:'Blackthorn', blurb:'Foes +12% HP, +1 power · score ×1.3',
    foeHpMult:1.12, foePower:1, startGold:0,   scoreMult:1.3 },
  { rank:3, numeral:'III', name:'Ironbriar',  blurb:'Foes +18% HP, +1 power, −20 start gold · score ×1.45',
    foeHpMult:1.18, foePower:1, startGold:-20, scoreMult:1.45 },
  { rank:4, numeral:'IV',  name:'Moonthorn',  blurb:'Foes +24% HP, +2 power, −20 start gold · score ×1.6',
    foeHpMult:1.24, foePower:2, startGold:-20, scoreMult:1.6 },
  { rank:5, numeral:'V',   name:'Emberthorn', blurb:'Foes +30% HP, +2 power, −30 start gold · score ×1.8',
    foeHpMult:1.3,  foePower:2, startGold:-30, scoreMult:1.8 },
];

export function rankByNumber(rank) {
  return BRIAR_RANKS[Math.max(0, Math.min(BRIAR_RANKS.length - 1, rank | 0))];
}

export function rankLabel(rank) {
  const r = rankByNumber(rank);
  return r.rank === 0 ? 'Unranked' : `Rank ${r.numeral} · ${r.name}`;
}
