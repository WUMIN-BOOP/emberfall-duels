// Rendering for Emberfall Duels v7: painted title with difficulty
// select and feature badges, tower map, relic bar, shrines, vaults,
// peddler, whispering-door events, forge / card-removal pickers,
// deck / help / achievements overlays, battle table and end screens.

import { CARDS, ELEMENTS } from './cards.js';
import { score, DIFFICULTIES, ACHIEVEMENTS, effValue, gradeFor } from './engine.js';
import { MAP_NODES, MAP_EDGES, NODE_TYPES, nodeById } from './map.js';
import { RELICS } from './relics.js';
import { BOONS } from './boons.js';
import { codexProgress, codexSummary, CODEX_TOTALS } from './codex.js';
import { FOES } from './engine.js';
import { REST_CHOICES } from './rewards.js';
import { BRIAR_RANKS, rankLabel } from './ascension.js';
import { dailyLabel, dailyModifier } from './daily.js';
import { weaknessFor, WEAKNESS_BONUS } from './weakness.js';
import { FUSIONS } from './fusion.js';
import { cardArt, wardenArt, duelistArt, arenaArt } from './art.js';

function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;',
  }[c]));
}

export function cardFace(id, index, playable, opts = {}) {
  const card = CARDS[id];
  const el = ELEMENTS[card.element];
  const tag = opts.static ? 'div' : 'button';
  const up = opts.up || 0;
  const value = opts.state ? effValue(opts.state, card) : card.value;
  const name = up ? `${card.name}+${up}` : card.name;
  const text = value !== card.value ? card.text.replace(String(card.value), String(value)) : card.text;
  return `
  <${tag} class="card ${el.className} rarity-${card.rarity.toLowerCase()} ${playable ? 'playable' : 'dim'} ${up ? 'upgraded' : ''}"
          ${opts.static ? '' : `data-play="${index}" ${playable ? '' : 'aria-disabled="true"'}`}
          aria-label="${esc(name)}, cost ${card.cost}, ${esc(text)}">
    <span class="card-top">
      <span class="cost" title="Energy cost">${card.cost}</span>
      <span class="card-name">${esc(name)}</span>
      <span class="element" title="${el.label}">${el.glyph}</span>
    </span>
    <span class="card-art">${cardArt(card)}<span class="art-value">${value}</span></span>
    <span class="card-type">${el.label} · ${esc(card.rarity)}${up ? ' · Forged' : ''}</span>
    <span class="card-text">${esc(text)}</span>
    <span class="card-flavor">${esc(card.flavor)}</span>
    ${opts.static ? '' : `<span class="card-key">${index + 1}</span>`}
  </${tag}>`;
}

function cardBack(index, total) {
  const tilt = (index - (total - 1) / 2) * 8;
  return `<span class="card-back" style="--tilt:${tilt}deg" aria-hidden="true"><span class="back-flame">▲</span><span class="back-star">✦</span></span>`;
}

function badges(who, isPlayer) {
  let out = '';
  if (who.shield > 0) out += `<span class="badge shield">⛨ Shield ${who.shield}</span>`;
  if (who.burn > 0) out += `<span class="badge burn">▲ Burn ${who.burn}</span>`;
  if (who.poison > 0) out += `<span class="badge poison">◆ Poison ${who.poison}</span>`;
  if (isPlayer && who.strength > 0) out += `<span class="badge strength">✦ Strength ${who.strength}</span>`;
  if (isPlayer && who.curse > 0) out += `<span class="badge curse">? Cursed −1 Energy</span>`;
  return out;
}

function hpBar(who, isPlayer) {
  const pct = Math.max(0, Math.round((who.hp / who.maxHp) * 100));
  const low = pct <= 30 ? ' low' : '';
  return `
    <span class="hpbar${low}" role="img" aria-label="${who.hp} of ${who.maxHp} health">
      <span class="hpfill" style="width:${pct}%"></span>
      <span class="hptext">♥ ${who.hp} / ${who.maxHp}</span>
    </span>${badges(who, isPlayer)}`;
}

function fxFloaters(state, side) {
  return state.fx.filter(f => f.side === side)
    .map((f, i) => `<span class="floater fx-${f.kind}" style="--i:${i}">${esc(f.text)}</span>`).join('');
}

function embers(n = 26) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const left = (i * 37.7) % 100, delay = (i * 0.83) % 9, dur = 7 + (i % 5), size = 3 + (i % 4);
    out += `<span class="ember-dot" style="left:${left}%;animation-delay:-${delay}s;animation-duration:${dur}s;width:${size}px;height:${size}px"></span>`;
  }
  return `<div class="embers" aria-hidden="true">${out}</div>`;
}

export function relicBar(state) {
  if (!state.relics || !state.relics.length) return '';
  // One readable row: name the first few relics, count the rest
  // (full names stay in the chip tooltip and the codex).
  const shown = state.relics.slice(0, 4);
  const hidden = state.relics.slice(4);
  const boons = state.boons || [];
  return `<div class="relic-bar" aria-label="Your relics">${shown.map(id => {
    const r = RELICS[id];
    return `<span class="relic-chip" title="${esc(r.name)} — ${esc(r.text)}"><i>${r.icon}</i>${esc(r.name)}</span>`;
  }).join('')}${hidden.length ? `<span class="relic-chip more-chip" title="${esc(hidden.map(id => RELICS[id].name).join(' · '))}">+${hidden.length} relics</span>` : ''}${boons.length ? `<span class="relic-chip boon-chip" title="${esc(boons.map(id => BOONS[id] ? BOONS[id].name : id).join(' · '))}">✧ ${boons.length} boons</span>` : ''}<span class="gold-chip" title="Gold">◎ ${state.gold} gold</span>
  <span class="util-bar">
    <button class="ghost util" data-action="deck" title="View your deck (D)">▦ Deck ${state.runDeck.length}</button>
    <button class="ghost util" data-action="achievements" title="Achievements (A)">★ ${state.achievements.length}/${ACHIEVEMENTS.length}</button>
    <button class="ghost util" data-action="codex" title="Codex collection (C)">▦ Codex</button>
    <button class="ghost util" data-action="help" title="How to play (H)">? Help</button>
    <button class="ghost util" data-action="music" title="Toggle music (M)">${state.musicOn ? '♪ Music on' : '♪ Music'}</button>
  </span></div>`;
}

function achievementChips(state) {
  if (!state.achievements.length) return '';
  return `<div class="ach-row" aria-label="Achievements unlocked">${state.achievements.map(id => {
    const a = ACHIEVEMENTS.find(x => x.id === id);
    return a ? `<span class="ach-chip" title="${esc(a.text)}">${a.icon} ${esc(a.name)}</span>` : '';
  }).join('')}</div>`;
}

// Deck viewer / help / achievements overlays (D / H / A, Esc closes).
export function renderOverlay(state) {
  if (!state.overlay) return '';
  let body = '';
  if (state.overlay === 'deck') {
    const counts = {};
    for (const id of state.runDeck) counts[id] = (counts[id] || 0) + 1;
    const ids = Object.keys(counts).sort((a, b) => CARDS[a].cost - CARDS[b].cost || CARDS[a].name.localeCompare(CARDS[b].name));
    body = `<h2>Your deck — ${state.runDeck.length} cards</h2>
      <p class="overlay-sub">Drafted, forged and thinned by your route up the tower.</p>
      <div class="deck-grid">${ids.map(id => `<div class="deck-cell">${cardFace(id, 0, true, { static:true, state, up:(state.upgraded||{})[id] || 0 })}<span class="deck-count">×${counts[id]}</span></div>`).join('')}</div>`;
  } else if (state.overlay === 'achievements') {
    body = `<h2>Achievements — ${state.achievements.length}/${ACHIEVEMENTS.length}</h2>
      <p class="overlay-sub">Unlocked live during the climb. Each is worth +120 score.</p>
      <div class="ach-grid">${ACHIEVEMENTS.map(a => {
        const got = state.achievements.includes(a.id);
        return `<div class="ach-card ${got ? 'got' : 'locked'}"><span class="ach-icon">${got ? a.icon : '?'}</span><strong>${esc(a.name)}</strong><span>${esc(a.text)}</span></div>`;
      }).join('')}</div>`;
  } else if (state.overlay === 'codex') {
    const prog = codexProgress(state);
    const cardNames = prog.cards.map(id => CARDS[id].name).sort().join(' · ');
    const wardenNames = prog.wardens.map(id => {
      if (!FOES[id]) return id;
      const w = weaknessFor(id);
      return w ? `${FOES[id].name} (weak ${ELEMENTS[w.element].glyph} ${ELEMENTS[w.element].label})` : FOES[id].name;
    }).join(' · ');
    body = `<h2>Codex — the tower collection</h2>
      <p class="overlay-sub">${esc(codexSummary(state))}</p>
      <div class="ach-grid">
        <div class="ach-card got"><span class="ach-icon">▦</span><strong>Cards ${prog.cards.length}/${CODEX_TOTALS.cards}</strong><span>${esc(cardNames || 'None yet')}</span></div>
        <div class="ach-card got"><span class="ach-icon">♜</span><strong>Wardens ${prog.wardens.length}/${CODEX_TOTALS.wardens}</strong><span>${esc(wardenNames || 'None faced yet')}</span></div>
        <div class="ach-card got"><span class="ach-icon">✦</span><strong>Relics ${prog.relics.length}/${CODEX_TOTALS.relics}</strong><span>${esc(prog.relics.map(id => RELICS[id].name).join(' · ') || 'None yet')}</span></div>
        <div class="ach-card got"><span class="ach-icon">✧</span><strong>Boons ${prog.boons.length}/${CODEX_TOTALS.boons}</strong><span>${esc(prog.boons.map(id => BOONS[id].name).join(' · ') || 'Draft one after your next card draft')}</span></div>
      </div>`;
  } else if (state.overlay === 'help') {
    body = `<h2>How to climb</h2>
      <div class="help-grid">
        <div><strong>The route</strong><span>Pick glowing map nodes: ⚔ battle · ♞ elite · ☾ rest shrine · ✦ vault · ◎ peddler · ? event · ♜ boss. HP, deck, relics and gold carry up.</span></div>
        <div><strong>Duels</strong><span>Click a card or press 1–7. E ends the turn. The intent pill telegraphs the foe's next move — guard heavy turns.</span></div>
        <div><strong>Element combos</strong><span>Play the same element in a row: damage cards gain +2, +4, +6… Prism Fall pays +3 per element type played this turn.</span></div>
        <div><strong>New tricks</strong><span>Echo repeats your last card · Exhaust cards are huge but gone for the duel · Retain keeps your hand · Shield Strike turns Shield into damage · Ash Pact discards to draw.</span></div>
        <div><strong>Build your deck</strong><span>Draft 1 of 3 after duels, then draft a boon 1 of 3. Forge-upgrade at shrines, buy removals from the peddler, gamble at whispering doors.</span></div>
        <div><strong>Weaknesses</strong><span>Every warden is weak to one element (+${WEAKNESS_BONUS} damage, shown on the table and codex). Draft toward the weakness of the route you pick.</span></div>
        <div><strong>Fusion</strong><span>At a rest shrine, fuse two recipe cards into one of 6 legendary fusion cards (Wildfire + Eclipse, Seed of Ruin + Supernova…). Ingredients are consumed.</span></div>
        <div><strong>Ranks &amp; daily seed</strong><span>Briar Ranks I–V toughen foes for a bigger score multiplier. The daily seeded climb gives everyone the same seed and one rotating modifier each day.</span></div>
        <div><strong>Keys</strong><span>1–7 play · E end turn · D deck · C codex · H help · A achievements · M music · R restart · Esc closes panels.</span></div>
      </div>`;
  }
  return `<div class="overlay" role="dialog" aria-modal="true">
    <div class="overlay-panel">${body}
      <button class="primary overlay-close" data-action="close-overlay">Close (Esc)</button>
    </div></div>`;
}

function mapMini(state) {
  if (!state.map) return '';
  const cur = state.node;
  return `<span class="map-mini" aria-label="Tower progress, 7 floors">${[1,2,3,4,5,6,7].map(f => {
    const done = MAP_NODES.some(n => n.floor === f && state.map.visited.includes(n.id));
    const cls = cur && cur.floor === f ? 'now' : done ? 'done' : '';
    return `<i class="mini-node ${cls}" title="Floor ${f}">${f}</i>`;
  }).join('<i class="mini-node">›</i>')}</span>`;
}

export function renderTitle(state) {
  const showcase = ['worldseed', 'spectrumCrown', 'umbralCrown', 'frozenMirror', 'twinAegis'];
  const difficulty = (state && state.difficulty) || 'standard';
  const rank = (state && state.rank) || 0;
  const mod = dailyModifier();
  return `
  <section class="screen title-screen">
    ${arenaArt()}${embers(30)}
    <div class="title-fighter title-warden" aria-hidden="true">${wardenArt(false)}</div>
    <div class="title-fighter title-duelist" aria-hidden="true">${duelistArt()}</div>
    <p class="kicker">CLIMB THE THORN TOWER · ONE RUN · ONE EMBER</p>
    <h1>Emberfall<br><span>Duels</span></h1>
    <p class="subtitle">A roguelite climb up the moonlit Thorn Tower: choose your route through
      battles, elites, shrines, vaults, a peddler and whispering doors. Draft, forge, fuse and thin
      your deck, collect 24 relics, draft 20 boons, exploit warden weaknesses — and take the ember from the Thorn Warden.</p>
    <div class="feature-badges" aria-label="Game features">
      <span>72 CARDS</span><span>12 WARDENS</span><span>24 RELICS</span><span>20 BOONS</span>
      <span>7 FLOORS · 22 NODES</span><span>6 FUSIONS</span>
      <span>WEAKNESSES · PHASE TWO</span><span>DAILY SEED · BRIAR I–V</span>
    </div>
    <div class="showcase" aria-hidden="true">
      ${showcase.map((id, i) => `<div class="showcase-card" style="--i:${i}">${cardFace(id, i, true, { static:true })}</div>`).join('')}
    </div>
    <div class="difficulty-row" role="group" aria-label="Choose difficulty">
      ${Object.values(DIFFICULTIES).map(d => `<button class="difficulty ${d.id === difficulty ? 'selected' : ''}"
        data-difficulty="${d.id}" aria-pressed="${d.id === difficulty}">
        <strong>${d.label}</strong><span>${esc(d.blurb)}</span></button>`).join('')}
    </div>
    <div class="rank-row" role="group" aria-label="Choose Briar Rank">
      <span class="rank-label">Briar Rank</span>
      ${BRIAR_RANKS.map(r => `<button class="rank ${r.rank === rank ? 'selected' : ''}"
        data-rank="${r.rank}" aria-pressed="${r.rank === rank}" title="${esc(r.name)} — ${esc(r.blurb)}">
        ${r.rank === 0 ? 'Off' : r.numeral}</button>`).join('')}
      <span class="rank-blurb">${esc(rankLabel(rank))} · ${esc(BRIAR_RANKS[rank].blurb)}</span>
    </div>
    <div class="start-row">
      <button class="primary big" data-action="start">▶ &nbsp;Begin the climb</button>
      <button class="primary big daily-btn" data-action="daily" title="${esc(mod.text)}">☾ &nbsp;${esc(dailyLabel())}</button>
    </div>
    <div class="howto">
      <div><strong>Choose your route</strong><span>Branching tower map: battle, elite, shrine, vault or shop — risk for reward.</span></div>
      <div><strong>Draft, forge, fuse, thin</strong><span>1-of-3 drafts, boon drafts, shrine forge upgrades, 6 fusion legends, peddler removal, 24 relics.</span></div>
      <div><strong>Chain &amp; exploit</strong><span>Same element in a row: combo +2, +4, +6… First weakness hit each turn: +${WEAKNESS_BONUS} damage. Perfect Guard and Charge Interrupt reward reading intent.</span></div>
      <div><strong>Survive phase two</strong><span>Every foe enrages below half HP. Shield expires each turn — guard the intent, interrupt charges, earn an S grade.</span></div>
    </div>
    <p class="controls">Mouse / touch to play · Keys 1–7 play a card · E ends turn · D deck · C codex · H help · A achievements · M music · R restarts</p>
  </section>`;
}

export function renderBattle(state) {
  const energyOrbs = Array.from({ length: state.maxEnergy }, (_, i) =>
    `<span class="orb ${i < state.energy ? 'full' : 'spent'}">◆</span>`).join('');
  const last = state.lastPlayed ? CARDS[state.lastPlayed] : null;
  const intentDanger = ['attack','hex','drain','curse','nova','flurry'].includes(state.intent.kind)
    && (state.intent.kind === 'flurry' ? state.intent.value * 3 : state.intent.value) >= 15;
  const enemyStruck = state.fx.some(f => f.side === 'enemy' && f.kind === 'hit');
  const playerStruck = state.fx.some(f => f.side === 'player' && f.kind === 'hit');
  const incoming = ['attack','hex','drain','curse','nova'].includes(state.intent.kind)
    ? Math.max(0, state.intent.value - state.weakened)
    : state.intent.kind === 'flurry' ? state.intent.value * 3 : 0;
  const hint = state.intent.kind === 'charge'
    ? '⚡ It is CHARGING — deal 15+ damage now to INTERRUPT and halve the heavy strike!'
    : incoming > state.player.shield
      ? `⛨ Intent hits for ${incoming}, your Shield is ${state.player.shield} — guard or weaken, or take ${incoming - state.player.shield}${incoming - state.player.shield >= 12 ? ' and be EXPOSED (+1 foe power)' : ''}. Fully block for PERFECT GUARD +1 Energy.`
      : state.enemy.weakness
        ? `☀ Weak to ${ELEMENTS[state.enemy.weakness].label}: first ${ELEMENTS[state.enemy.weakness].label} hit this turn +${WEAKNESS_BONUS}. Chain same element for combo. Shield expires at turn end.`
        : 'Chain same element for combo. Shield expires at turn end.';
  return `
  <section class="screen battle-screen">
    <header class="topbar">
      <span class="brand">✦ EMBERFALL DUELS</span>
      <span class="run-pill" aria-label="Tower floor">${state.node ? `Floor ${state.node.floor}/7 · ${esc(state.node.name)}` : 'The Thorn Tower'}</span>
      ${mapMini(state)}
      <span class="turn-pill diff-${state.difficulty}">${DIFFICULTIES[state.difficulty].label}${state.daily ? ' · ☾ Daily' : (state.rank ? ` · Rank ${BRIAR_RANKS[state.rank].numeral}` : '')}</span>
      <span class="turn-pill">Turn ${state.turn}</span>
      <span class="score-pill">Score ${score(state)}</span>
      ${state.combo >= 1 ? `<span class="combo-pill">Combo ×${state.combo + 1} · +${(state.combo + 1) * 2} dmg</span>` : ''}
      <button class="ghost" data-action="restart">↻ Restart (R)</button>
    </header>
    ${relicBar(state)}

    <div class="arena">
      ${arenaArt()}${embers(18)}
      <div class="fighter-side enemy-side">
        <div class="portrait enemy-portrait ${state.enraged ? 'enraged' : ''} ${enemyStruck ? 'struck' : ''}">${wardenArt(state.enraged, state.enemy.variant)}${fxFloaters(state, 'enemy')}</div>
        <div class="fighter-card">
          <div class="fighter-name">${esc(state.enemy.name)} <span class="fighter-title">${esc(state.enemy.title)}</span>${state.enraged ? ' <span class="enrage-tag">ENRAGED</span>' : ''}</div>
          <div class="fighter-stats">${hpBar(state.enemy, false)}</div>
          <div class="intent ${intentDanger ? 'danger' : ''}">⚔ Intent: ${esc(state.intent.label)}${state.weakened ? ` (−${state.weakened})` : ''}</div>
          ${state.enemy.weakness ? `<div class="weakness-pill" title="${esc(weaknessFor(state.enemy.foeId).text)}">☀ Weak to ${ELEMENTS[state.enemy.weakness].glyph} ${ELEMENTS[state.enemy.weakness].label} · +${WEAKNESS_BONUS} dmg</div>` : ''}
        </div>
        <div class="enemy-hand" aria-label="Warden hand, ${state.enemy.handSize} cards face down">
          ${Array.from({ length: state.enemy.handSize }, (_, i) => cardBack(i, state.enemy.handSize)).join('')}
        </div>
      </div>

      <div class="arena-center">
        <div class="pile"><span class="pile-card">✦</span><span>Deck<br><strong>${state.deck.length}</strong></span></div>
        <div class="center-stage">
          ${last ? `<div class="played-slot">${cardFace(state.lastPlayed, 0, true, { static:true, state, up:(state.upgraded||{})[state.lastPlayed] || 0 })}</div>`
                 : '<div class="played-empty">Play a card<br>onto the table</div>'}
          <p class="message">${esc(state.message)}</p>
        </div>
        <div class="pile"><span class="pile-card discard-pile">◆</span><span>Discard<br><strong>${state.discard.length}</strong></span></div>
      </div>

      <div class="fighter-side player-side">
        <div class="portrait player-portrait ${playerStruck ? 'struck' : ''}">${duelistArt()}${fxFloaters(state, 'player')}</div>
        <div class="fighter-card">
          <div class="fighter-name">${esc(state.player.name)}</div>
          <div class="fighter-stats">${hpBar(state.player, true)}</div>
        </div>
        <div class="energy" aria-label="Energy ${state.energy} of ${state.maxEnergy}">
          <span class="energy-label">Energy</span>${energyOrbs}
          <strong>${state.energy}/${state.maxEnergy}</strong>
        </div>
        <button class="primary end-turn" data-action="end-turn">End turn ⏎<span>E</span></button>
      </div>
    </div>

    <p class="hint-bar">${esc(hint)}</p>
    <div class="hand" aria-label="Your hand">
      ${state.hand.map((id, i) => cardFace(id, i, CARDS[id].cost <= state.energy, { state, up:(state.upgraded||{})[id] || 0 })).join('')
        || '<p class="empty-hand">No cards in hand — end the turn to draw.</p>'}
    </div>
  </section>`;
}

export function renderEnd(state) {
  const won = state.screen === 'win';
  return `
  <section class="screen end-screen ${won ? 'win' : 'loss'}">
    ${arenaArt()}${embers(won ? 36 : 10)}
    <div class="end-fighter" aria-hidden="true">${won ? duelistArt() : wardenArt(true, state.enemy ? state.enemy.variant : 'warden')}</div>
    <p class="kicker">${won ? 'TOWER CLIMBED · THE EMBER IS YOURS' : 'THE BRIAR CLOSES'}</p>
    <h1 class="end-title">${won ? '★ Victory!' : 'Defeat'} <span class="grade-badge grade-${gradeFor(state, score(state)).letter}">${gradeFor(state, score(state)).letter}</span></h1>
    <p class="grade-label">Run grade: ${esc(gradeFor(state, score(state)).label)} · ${state.perfectGuards || 0} perfect guards · ${state.interrupts || 0} interrupts</p>
    <p class="subtitle">${esc(state.message)}</p>
    <div class="end-stats">
      <div><strong>${score(state)}</strong><span>Final score</span></div>
      <div><strong>${state.turn}</strong><span>Turns</span></div>
      <div><strong>${state.played}</strong><span>Cards played</span></div>
      <div><strong>${state.damageDealt}</strong><span>Damage dealt</span></div>
      <div><strong>×${state.maxCombo + 1}</strong><span>Best combo</span></div>
      <div><strong>${state.cleared} nodes</strong><span>Tower climbed</span></div>
      <div><strong>${state.relics.length} relics · ${state.gold}◎</strong><span>Relics &amp; gold</span></div>
      <div><strong>${state.player.hp} ♥</strong><span>HP left · ${DIFFICULTIES[state.difficulty].label}</span></div>
      <div><strong>${(state.boons || []).length} boons</strong><span>Boons drafted</span></div>
      <div><strong>${state.runDeck.length} cards</strong><span>Deck · ${state.achievements.length}/${ACHIEVEMENTS.length} achievements</span></div>
      <div><strong>${state.fusions || 0} fusions</strong><span>Fusion legends forged</span></div>
      <div><strong>${state.weaknessHits || 0} weak hits</strong><span>${state.daily ? esc(state.dailyLabel) : esc(rankLabel(state.rank || 0))}</span></div>
    </div>
    ${achievementChips(state)}
    ${relicBar(state)}
    <button class="primary big" data-action="restart">↻ &nbsp;Climb again</button>
    <p class="controls">Press R or Enter to play again</p>
  </section>`;
}

export function renderReward(state) {
  const next = 'the tower map — choose your next route';
  return `
  <section class="screen reward-screen">
    ${arenaArt()}${embers(34)}
    <p class="kicker">SPOILS OF THE TOWER · DRAFT A REWARD</p>
    <h1 class="reward-title">Choose your spoils</h1>
    <p class="subtitle">${esc(state.message)} Next: <strong>${next}</strong>.
      Your HP (${state.player.hp}/${state.player.maxHp}) and deck (${state.runDeck.length} cards) carry on.</p>
    <div class="reward-row" role="group" aria-label="Draft one reward card">
      ${state.rewardChoices.map((id, i) => `
        <button class="reward-choice" data-reward="${i}" aria-label="Draft ${esc(CARDS[id].name)}">
          ${cardFace(id, i, true, { static:true })}
          <span class="reward-pick">Draft ${esc(CARDS[id].name)} · key ${i + 1}</span>
        </button>`).join('')}
    </div>
    <button class="ghost skip-draft" data-action="skip-draft">Skip the draft →</button>
    <p class="controls">Click a card or press 1–3 · S skips · the other two vanish into the briar</p>
  </section>`;
}

export function renderBoon(state) {
  return `
  <section class="screen reward-screen">
    ${arenaArt()}${embers(38)}
    <p class="kicker">MOONLIGHT BOON · DRAFT 1 OF ${state.boonChoices.length}</p>
    <h1 class="reward-title">Choose your boon</h1>
    <p class="subtitle">${esc(state.message)} Boons are permanent for the climb —
      you hold ${(state.boons || []).length} of 16.</p>
    ${relicBar(state)}
    <div class="choice-row" role="group" aria-label="Draft one boon">
      ${state.boonChoices.map((id, i) => { const b = BOONS[id]; return `
        <button class="choice-card boon-choice" data-boon="${i}" aria-label="Draft ${esc(b.name)}">
          <span class="choice-icon big-icon">${b.icon}</span><strong>${esc(b.name)}</strong>
          <span>${esc(b.text)}</span><span class="reward-pick">Draft it · key ${i + 1}</span>
        </button>`; }).join('')}
    </div>
    <p class="controls">Click a boon or press 1–3 · the other blessings fade into moonlight</p>
  </section>`;
}

export function renderMap(state) {
  const edges = Object.entries(MAP_EDGES).flatMap(([from, tos]) => tos.map(to => {
    const a = nodeById(from), b = nodeById(to);
    const lit = state.map.visited.includes(from) && (state.map.visited.includes(to) || state.map.available.includes(to));
    return `<line x1="${a.x * 10}" y1="${a.y * 6.2}" x2="${b.x * 10}" y2="${b.y * 6.2}" class="map-edge ${lit ? 'lit' : ''}"/>`;
  })).join('');
  const nodes = MAP_NODES.map(n => {
    const done = state.map.visited.includes(n.id);
    const open = state.map.available.includes(n.id);
    const t = NODE_TYPES[n.type];
    return `<button class="map-node type-${n.type} ${done ? 'done' : ''} ${open ? 'open' : 'locked'}"
      style="left:${n.x}%;top:${n.y}%" ${open ? `data-node="${n.id}"` : 'disabled'}
      aria-label="${esc(n.name)}, ${t.label}${open ? ', reachable' : ''}" title="${esc(n.name)} — ${t.blurb}">
      <span class="node-icon">${done ? '✓' : t.icon}</span>
      <span class="node-name">${esc(n.name)}</span>
      <span class="node-type">${t.label}</span>
    </button>`;
  }).join('');
  return `
  <section class="screen map-screen">
    ${arenaArt()}${embers(24)}
    <header class="topbar">
      <span class="brand">✦ THE THORN TOWER</span>
      <span class="turn-pill">♥ ${state.player.hp}/${state.player.maxHp}</span>
      <span class="score-pill">Deck ${state.runDeck.length} cards</span>
      <span class="score-pill">Score ${score(state)}</span>
      <button class="ghost" data-action="restart">↻ Restart (R)</button>
    </header>
    ${relicBar(state)}
    <p class="map-message">${esc(state.message)}</p>
    <div class="tower-map" role="group" aria-label="Tower map, choose a glowing node">
      <svg class="map-edges" viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true">${edges}</svg>
      <div class="tower-spire" aria-hidden="true"></div>
      ${nodes}
    </div>
    <p class="controls">Click a glowing node to climb · ⚔ battle · ♞ elite · ☾ rest shrine · ✦ treasure vault · ◎ peddler · ? event · ♜ boss</p>
  </section>`;
}

export function renderRest(state) {
  return `
  <section class="screen reward-screen">
    ${arenaArt()}${embers(20)}
    <p class="kicker">REST SHRINE · ${esc(state.node ? state.node.name.toUpperCase() : '')}</p>
    <h1 class="reward-title">Rest a while</h1>
    <p class="subtitle">${esc(state.message)} Your HP: ${state.player.hp}/${state.player.maxHp}.</p>
    ${relicBar(state)}
    <div class="choice-row" role="group" aria-label="Rest choices">
      ${REST_CHOICES.map((c, i) => `
        <button class="choice-card" data-rest="${c.id}">
          <span class="choice-icon">${c.icon}</span><strong>${c.name}</strong>
          <span>${c.text}</span><span class="reward-pick">Choose · key ${i + 1}</span>
        </button>`).join('')}
    </div>
  </section>`;
}

export function renderRelic(state) {
  return `
  <section class="screen reward-screen">
    ${arenaArt()}${embers(34)}
    <p class="kicker">TREASURE VAULT · CHOOSE A RELIC</p>
    <h1 class="reward-title">Relics of the tower</h1>
    <p class="subtitle">${esc(state.message)}</p>
    ${relicBar(state)}
    <div class="choice-row" role="group" aria-label="Choose one relic">
      ${state.relicChoices.map((id, i) => { const r = RELICS[id]; return `
        <button class="choice-card relic-choice" data-relic="${i}">
          <span class="choice-icon big-icon">${r.icon}</span><strong>${esc(r.name)}</strong>
          <span>${esc(r.text)}</span><span class="reward-pick">Take it · key ${i + 1}</span>
        </button>`; }).join('')}
    </div>
  </section>`;
}

export function renderShop(state) {
  return `
  <section class="screen reward-screen">
    ${arenaArt()}${embers(22)}
    <p class="kicker">THE PEDDLER · ◎ ${state.gold} GOLD</p>
    <h1 class="reward-title">Peddler's wares</h1>
    <p class="subtitle">${esc(state.message)} HP ${state.player.hp}/${state.player.maxHp} · deck ${state.runDeck.length} cards.</p>
    ${relicBar(state)}
    <div class="shop-grid" role="group" aria-label="Shop items">
      ${state.shopItems.map((item, i) => `
        <button class="choice-card shop-item ${item.sold ? 'sold' : ''}" data-shop="${i}" ${item.sold || state.gold < item.price ? 'disabled' : ''}>
          ${item.kind === 'card' ? cardFace(item.id, i, true, { static:true }) : `<span class="choice-icon big-icon">${item.kind === 'relic' ? RELICS[item.id].icon : item.kind === 'remove' ? '✕' : '☾'}</span><strong>${esc(item.label)}</strong><span>${esc(item.blurb)}</span>`}
          <span class="reward-pick">${item.sold ? 'Sold' : `◎ ${item.price} gold · key ${i + 1}`}</span>
        </button>`).join('')}
    </div>
    <button class="primary" data-action="leave-shop">Leave &amp; climb on →</button>
  </section>`;
}

export function renderEvent(state) {
  const ev = state.event;
  return `
  <section class="screen reward-screen">
    ${arenaArt()}${embers(26)}
    <p class="kicker">WHISPERING DOOR · ${esc(state.node ? state.node.name.toUpperCase() : 'EVENT')}</p>
    <h1 class="reward-title">${esc(ev.title)}</h1>
    <p class="subtitle">${esc(ev.text)} Your HP: ${state.player.hp}/${state.player.maxHp} · ◎ ${state.gold} gold.</p>
    ${relicBar(state)}
    <div class="choice-row" role="group" aria-label="Event choices">
      ${ev.choices.map((c, i) => `
        <button class="choice-card event-choice" data-event="${i}" ${c.cost && state.gold < c.cost ? 'disabled' : ''}>
          <span class="choice-icon">${ev.icon}</span><strong>${esc(c.label)}</strong>
          <span>${esc(c.desc)}</span><span class="reward-pick">Choose · key ${i + 1}</span>
        </button>`).join('')}
    </div>
  </section>`;
}

function deckPicker(state, mode) {
  const counts = {};
  for (const id of state.runDeck) counts[id] = (counts[id] || 0) + 1;
  let ids = Object.keys(counts);
  if (mode === 'forge') ids = ids.filter(id => !['echo','energy'].includes(CARDS[id].kind));
  ids.sort((a, b) => CARDS[a].cost - CARDS[b].cost || CARDS[a].name.localeCompare(CARDS[b].name));
  return `<div class="picker-grid" role="group" aria-label="Choose a card">
    ${ids.map(id => `<button class="picker-cell" data-${mode}="${id}" aria-label="${mode === 'forge' ? 'Upgrade' : 'Remove'} ${esc(CARDS[id].name)}">
      ${cardFace(id, 0, true, { static:true, state, up:(state.upgraded||{})[id] || 0 })}
      <span class="deck-count">×${counts[id]}</span>
      <span class="picker-action">${mode === 'forge' ? `Forge → +${((state.upgraded||{})[id] || 0) + 1}` : 'Remove ✕'}</span>
    </button>`).join('')}
  </div>`;
}

export function renderForge(state) {
  return `
  <section class="screen reward-screen picker-screen">
    ${arenaArt()}${embers(24)}
    <p class="kicker">SHRINE FORGE · PERMANENT UPGRADE</p>
    <h1 class="reward-title">Forge a card</h1>
    <p class="subtitle">${esc(state.message)} Upgrades add +3 value (+1 for multi-hit / draw) for the rest of the climb.</p>
    ${relicBar(state)}
    ${deckPicker(state, 'forge')}
  </section>`;
}

export function renderRemove(state) {
  return `
  <section class="screen reward-screen picker-screen">
    ${arenaArt()}${embers(18)}
    <p class="kicker">CARD REMOVAL · THIN THE DECK</p>
    <h1 class="reward-title">Shed a card</h1>
    <p class="subtitle">${esc(state.message)}</p>
    ${relicBar(state)}
    ${deckPicker(state, 'remove')}
  </section>`;
}

export function renderFusion(state) {
  const counts = {};
  for (const id of state.runDeck) counts[id] = (counts[id] || 0) + 1;
  const ids = Object.keys(counts)
    .sort((a, b) => CARDS[a].cost - CARDS[b].cost || CARDS[a].name.localeCompare(CARDS[b].name));
  const recipes = FUSIONS.map(f =>
    `${CARDS[f.a].name} + ${CARDS[f.b].name} → ${CARDS[f.result].name}`).join(' · ');
  return `
  <section class="screen reward-screen picker-screen">
    ${arenaArt()}${embers(30)}
    <p class="kicker">SHRINE CRUCIBLE · CARD FUSION</p>
    <h1 class="reward-title">Fuse a legend</h1>
    <p class="subtitle">${esc(state.message)}</p>
    <p class="fusion-recipes">Recipes: ${esc(recipes)}</p>
    ${relicBar(state)}
    <div class="picker-grid" role="group" aria-label="Pick two recipe cards to fuse">
      ${ids.map(id => `<button class="picker-cell ${state.fusionPick.includes(id) ? 'picked' : ''}" data-fuse="${id}"
        aria-label="Fuse ${esc(CARDS[id].name)}">
        ${cardFace(id, 0, true, { static:true, state, up:(state.upgraded||{})[id] || 0 })}
        <span class="deck-count">×${counts[id]}</span>
        <span class="picker-action">${state.fusionPick.includes(id) ? 'In crucible ✧' : 'Add to crucible'}</span>
      </button>`).join('')}
    </div>
    <button class="ghost" data-action="leave-fusion">Step back from the crucible</button>
  </section>`;
}

export function render(state) {
  const overlay = renderOverlay(state);
  if (state.screen === 'title') return renderTitle(state) + overlay;
  if (state.screen === 'map') return renderMap(state) + overlay;
  if (state.screen === 'rest') return renderRest(state) + overlay;
  if (state.screen === 'relic') return renderRelic(state) + overlay;
  if (state.screen === 'shop') return renderShop(state) + overlay;
  if (state.screen === 'event') return renderEvent(state) + overlay;
  if (state.screen === 'forge') return renderForge(state) + overlay;
  if (state.screen === 'fusion') return renderFusion(state) + overlay;
  if (state.screen === 'remove') return renderRemove(state) + overlay;
  if (state.screen === 'reward') return renderReward(state) + overlay;
  if (state.screen === 'boon') return renderBoon(state) + overlay;
  if (state.screen === 'win' || state.screen === 'loss') return renderEnd(state) + overlay;
  return renderBattle(state) + overlay;
}
