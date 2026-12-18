// Rendering for Emberfall Duels v2: painted title screen, moonlit
// arena with both fighters, floating combat text, and end screens.

import { CARDS, ELEMENTS } from './cards.js';
import { score } from './engine.js';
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
  return `
  <${tag} class="card ${el.className} rarity-${card.rarity.toLowerCase()} ${playable ? 'playable' : 'dim'}"
          ${opts.static ? '' : `data-play="${index}" ${playable ? '' : 'aria-disabled="true"'}`}
          aria-label="${esc(card.name)}, cost ${card.cost}, ${esc(card.text)}">
    <span class="card-top">
      <span class="cost" title="Energy cost">${card.cost}</span>
      <span class="card-name">${esc(card.name)}</span>
      <span class="element" title="${el.label}">${el.glyph}</span>
    </span>
    <span class="card-art">${cardArt(card)}<span class="art-value">${card.value}</span></span>
    <span class="card-type">${el.label} · ${esc(card.rarity)}</span>
    <span class="card-text">${esc(card.text)}</span>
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

export function renderTitle() {
  const showcase = ['inferno', 'starfall', 'briarWall', 'phoenixGrace'];
  return `
  <section class="screen title-screen">
    ${arenaArt()}${embers(30)}
    <div class="title-fighter title-warden" aria-hidden="true">${wardenArt(false)}</div>
    <div class="title-fighter title-duelist" aria-hidden="true">${duelistArt()}</div>
    <p class="kicker">A CARD DUEL · ONE TABLE · ONE EMBER</p>
    <h1>Emberfall<br><span>Duels</span></h1>
    <p class="subtitle">Outplay the Thorn Warden. Chain elements for scaling combo damage,
      stack Burn and Poison, read the intent, guard the heavy turns — and take the ember.</p>
    <div class="showcase" aria-hidden="true">
      ${showcase.map((id, i) => `<div class="showcase-card" style="--i:${i}">${cardFace(id, i, true, { static:true })}</div>`).join('')}
    </div>
    <button class="primary big" data-action="start">▶ &nbsp;Start the duel</button>
    <div class="howto">
      <div><strong>Play cards</strong><span>Click a card or press 1–7. Cards cost Energy.</span></div>
      <div><strong>Chain elements</strong><span>Same element in a row: combo damage grows +2, +4, +6…</span></div>
      <div><strong>Stack status</strong><span>Burn fades, Poison never does. Strength empowers every hit.</span></div>
      <div><strong>Survive phase two</strong><span>Below half HP the Warden enrages. Bring him to 0 first.</span></div>
    </div>
    <p class="controls">Mouse / touch to play · Keys 1–7 play a card · E ends turn · R restarts</p>
  </section>`;
}

export function renderBattle(state) {
  const energyOrbs = Array.from({ length: state.maxEnergy }, (_, i) =>
    `<span class="orb ${i < state.energy ? 'full' : 'spent'}">◆</span>`).join('');
  const last = state.lastPlayed ? CARDS[state.lastPlayed] : null;
  const intentDanger = ['attack','hex','drain'].includes(state.intent.kind) && state.intent.value >= 15;
  return `
  <section class="screen battle-screen">
    <header class="topbar">
      <span class="brand">✦ EMBERFALL DUELS</span>
      <span class="turn-pill">Turn ${state.turn}</span>
      <span class="score-pill">Score ${score(state)}</span>
      ${state.combo >= 1 ? `<span class="combo-pill">Combo ×${state.combo + 1} · next damage +${(state.combo + 1) * 2}</span>` : ''}
      <button class="ghost" data-action="restart">↻ Restart (R)</button>
    </header>

    <div class="arena">
      ${arenaArt()}${embers(18)}
      <div class="fighter-side enemy-side">
        <div class="portrait enemy-portrait ${state.enraged ? 'enraged' : ''}">${wardenArt(state.enraged)}${fxFloaters(state, 'enemy')}</div>
        <div class="fighter-card">
          <div class="fighter-name">${esc(state.enemy.name)}${state.enraged ? ' <span class="enrage-tag">ENRAGED</span>' : ''}</div>
          <div class="fighter-stats">${hpBar(state.enemy, false)}</div>
          <div class="intent ${intentDanger ? 'danger' : ''}">⚔ Intent: ${esc(state.intent.label)}${state.weakened ? ` (−${state.weakened})` : ''}</div>
        </div>
        <div class="enemy-hand" aria-label="Warden hand, ${state.enemy.handSize} cards face down">
          ${Array.from({ length: state.enemy.handSize }, (_, i) => cardBack(i, state.enemy.handSize)).join('')}
        </div>
      </div>

      <div class="arena-center">
        <div class="pile"><span class="pile-card">✦</span><span>Deck<br><strong>${state.deck.length}</strong></span></div>
        <div class="center-stage">
          ${last ? `<div class="played-slot">${cardFace(state.lastPlayed, 0, true, { static:true })}</div>`
                 : '<div class="played-empty">Play a card<br>onto the table</div>'}
          <p class="message">${esc(state.message)}</p>
        </div>
        <div class="pile"><span class="pile-card discard-pile">◆</span><span>Discard<br><strong>${state.discard.length}</strong></span></div>
      </div>

      <div class="fighter-side player-side">
        <div class="portrait player-portrait">${duelistArt()}${fxFloaters(state, 'player')}</div>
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

    <div class="hand" aria-label="Your hand">
      ${state.hand.map((id, i) => cardFace(id, i, CARDS[id].cost <= state.energy)).join('')
        || '<p class="empty-hand">No cards in hand — end the turn to draw.</p>'}
    </div>
  </section>`;
}

export function renderEnd(state) {
  const won = state.screen === 'win';
  return `
  <section class="screen end-screen ${won ? 'win' : 'loss'}">
    ${arenaArt()}${embers(won ? 36 : 10)}
    <div class="end-fighter" aria-hidden="true">${won ? duelistArt() : wardenArt(true)}</div>
    <p class="kicker">${won ? 'THE EMBER IS YOURS' : 'THE BRIAR CLOSES'}</p>
    <h1 class="end-title">${won ? '★ Victory!' : 'Defeat'}</h1>
    <p class="subtitle">${esc(state.message)}</p>
    <div class="end-stats">
      <div><strong>${score(state)}</strong><span>Final score</span></div>
      <div><strong>${state.turn}</strong><span>Turns</span></div>
      <div><strong>${state.played}</strong><span>Cards played</span></div>
      <div><strong>${state.damageDealt}</strong><span>Damage dealt</span></div>
      <div><strong>×${state.maxCombo + 1}</strong><span>Best combo</span></div>
      <div><strong>${state.player.hp} ♥</strong><span>Your HP left</span></div>
    </div>
    <button class="primary big" data-action="restart">↻ &nbsp;Duel again</button>
    <p class="controls">Press R or Enter to play again</p>
  </section>`;
}

export function render(state) {
  if (state.screen === 'title') return renderTitle();
  if (state.screen === 'win' || state.screen === 'loss') return renderEnd(state);
  return renderBattle(state);
}
