// Codex for Emberfall Duels v7: the run collection screen (key C).
// Tracks discovered cards, wardens faced, relics held, boons drafted
// and achievements unlocked — 72 cards, 12 wardens, 24 relics,
// 20 boons, 20 achievements, all counted live from engine state.
// Wardens list their elemental weakness (see weakness.js).

import { CARDS } from './cards.js';
import { RELICS } from './relics.js';
import { BOONS } from './boons.js';

export const CODEX_TOTALS = { cards: 72, wardens: 12, relics: 24, boons: 20, achievements: 20 };

export function codexProgress(state) {
  const discovered = new Set([...(state.runDeck || []), ...(state.drafted || [])]);
  return {
    cards: [...discovered].filter(id => CARDS[id]),
    wardens: [...(state.seenFoes || [])],
    relics: [...(state.relics || [])].filter(id => RELICS[id]),
    boons: [...(state.boons || [])].filter(id => BOONS[id]),
    achievements: [...(state.achievements || [])],
  };
}

export function codexSummary(state) {
  const p = codexProgress(state);
  return `Cards ${p.cards.length}/${CODEX_TOTALS.cards} · Wardens ${p.wardens.length}/${CODEX_TOTALS.wardens}`
    + ` · Relics ${p.relics.length}/${CODEX_TOTALS.relics} · Boons ${p.boons.length}/${CODEX_TOTALS.boons}`
    + ` · Achievements ${p.achievements.length}/${CODEX_TOTALS.achievements}`;
}
