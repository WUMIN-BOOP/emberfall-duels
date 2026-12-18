// Daily seeded climb for Emberfall Duels v6: everyone who climbs on
// the same calendar day gets the same seed — same shuffles, drafts,
// relic rolls and event — plus one rotating daily modifier. Pure
// date maths, no network, works offline.

export const DAILY_MODIFIERS = [
  { id:'emberDawn',   icon:'▲', name:'Ember Dawn',
    text:'Start with +1 Strength. Every foe hits +1 harder.' },
  { id:'moonPurse',   icon:'◎', name:'Moonlit Purse',
    text:'Start with +80 gold. The peddler is already smiling.' },
  { id:'thornHarvest', icon:'◆', name:'Thorn Harvest',
    text:'Start holding the Thorn Idol relic.' },
  { id:'starfallGift', icon:'✦', name:'Starfall Gift',
    text:'A Supernova is shuffled into your starting deck.' },
  { id:'glassTower',  icon:'☾', name:'Glass Tower',
    text:'Start at −6 Max HP. Winning scores +600 bonus.' },
  { id:'tideBlessing', icon:'●', name:'Tide Blessing',
    text:'Start holding the Tide Pearl relic and +4 Max HP.' },
];

// Deterministic seed from a calendar date: 2026-12-19 -> stable int.
export function dailySeed(date = new Date()) {
  const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
  let h = (y * 372 + m * 31 + d) >>> 0;
  h = (h * 2654435761) >>> 0;
  h ^= h >> 13; h = (h * 1274126177) >>> 0; h ^= h >> 16;
  return (h % 2147483646) + 1;
}

export function dailyModifier(date = new Date()) {
  return DAILY_MODIFIERS[dailySeed(date) % DAILY_MODIFIERS.length];
}

export function dailyLabel(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const mod = dailyModifier(date);
  return `Daily seed ${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} · ${mod.icon} ${mod.name}`;
}
