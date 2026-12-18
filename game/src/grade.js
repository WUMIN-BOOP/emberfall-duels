// Run grade for Emberfall Duels v7: S / A / B / C from score,
// remaining HP, skill play (perfect guards, interrupts, weakness
// hits) and how far up the tower the climb reached. Shown big on
// the victory / defeat screens so every run ends with a verdict.

export function gradeFor(state, scoreValue) {
  const skill = (state.perfectGuards || 0) * 2 + (state.interrupts || 0) * 3
    + Math.min(6, state.weaknessHits || 0);
  const points = scoreValue / 1000 + (state.player.hp || 0) / 8 + skill
    + (state.cleared || 0) * 1.2 + (state.screen === 'win' ? 6 : 0);
  const won = state.screen === 'win';
  if (won && points >= 22) return { letter:'S', label:'S — Legend of the Briar', points };
  if (won && points >= 16) return { letter:'A', label:'A — Master Duelist', points };
  if (points >= 10) return { letter:'B', label:'B — Tower Duelist', points };
  return { letter:'C', label:'C — Ember Apprentice', points };
}
