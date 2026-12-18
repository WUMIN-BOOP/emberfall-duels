// Rendering for Emberfall Duels: title screen, the duel table with
// both hands, and the win / loss screens. Pure string templates fed
// by engine state; main.js owns the events.

import { CARDS, ELEMENTS } from './cards.js';
import { score } from './engine.js';

function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

export function cardFace(id, index, playable) {
  const card = CARDS[id];
  const el = ELEMENTS[card.element];
  return `
  <button class="card ${el.className} ${playable ? 'playable' : 'dim'}"
          data-play="${index}" ${playable ? '' : 'aria-disabled="true"'}
          aria-label="${esc(card.name)}, cost ${card.cost}, ${esc(card.text)}">
    <span class="card-top">
      <span class="cost" title="Energy cost">${card.cost}</span>
      <span class="card-name">${esc(card.name)}</span>
      <span class="element" title="${el.label}">${el.glyph}</span>
    </span>
    <span class="card-art" aria-hidden="true">
      <span class="art-glyph">${el.glyph}</span>
      <span class="art-value">${card.value}</span>
    </span>
    <span class="card-type">${el.label} · ${esc(card.rarity)}</span>
    <span class="card-text">${esc(card.text)}</span>
    <span class="card-flavor">${esc(card.flavor)}</span>
    <span class="card-key">${index + 1}</span>
  </button>`;
}

function cardBack(index, total) {
  const tilt = (index - (total - 1) / 2) * 7;
  return `<span class="card-back" style="--tilt:${tilt}deg" aria-hidden="true"><span>✦</span></span>`;
}

function hpBar(who) {
  const pct = Math.max(0, Math.round((who.hp / who.maxHp) * 100));
  return `
    <span class="hpbar" role="img" aria-label="${who.hp} of ${who.maxHp} health">
      <span class="hpfill" style="width:${pct}%"></span>
      <span class="hptext">♥ ${who.hp} / ${who.maxHp}</span>
    </span>
    ${who.shield > 0 ? `<span class="badge shield">⛨ Shield ${who.shield}</span>` : ''}
    ${who.burn > 0 ? `<span class="badge burn">▲ Burn ${who.burn}</span>` : ''}`;
}

export function renderTitle() {
  const showcase = ['starfall', 'emberSurge', 'briarWall', 'stillWater'];
  return `
  <section class="screen title-screen">
    <div class="title-glow" aria-hidden="true"></div>
    <p class="kicker">A TINY CARD DUEL · ONE TABLE · ONE EMBER</p>
    <h1>Emberfall<br><span>Duels</span></h1>
    <p class="subtitle">Outplay the Thorn Warden. Chain elements for combo damage,
      read the Warden intent, guard the heavy turns — and take the ember.</p>
    <div class="showcase" aria-hidden="true">
      ${showcase.map((id, i) => `<div class="showcase-card" style="--i:${i}">${cardFace(id, i, true)}</div>`).join('')}
    </div>
    <button class="primary" data-action="start">▶ &nbsp;Start the duel</button>
    <div class="howto">
      <div><strong>Play cards</strong><span>Click a card or press 1–7. Cards cost Energy.</span></div>
      <div><strong>Chain elements</strong><span>Same element twice in a row: +2 damage combo.</span></div>
      <div><strong>Read intent</strong><span>The Warden telegraphs every move. Guard the big ones.</span></div>
      <div><strong>Win</strong><span>Bring the Warden to 0 HP before your 30 HP runs out.</span></div>
    </div>
    <p class="controls">Mouse / touch to play · Keys 1–7 play a card · E ends turn · R restarts</p>
  </section>`;
}

export function renderBattle(state) {
  const energyOrbs = Array.from({ length: state.maxEnergy }, (_, i) =>
    `<span class="orb ${i < state.energy ? 'full' : 'spent'}">◆</span>`).join('');
  const last = state.lastPlayed ? CARDS[state.lastPlayed] : null;
  return `
  <section class="screen battle-screen">
    <header class="topbar">
      <span class="brand">✦ EMBERFALL DUELS</span>
      <span class="turn-pill">Turn ${state.turn}</span>
      <span class="score-pill">Score ${score(state)}</span>
      <button class="ghost" data-action="restart">↻ Restart (R)</button>
    </header>

    <div class="enemy-row">
      <div class="portrait enemy-portrait" aria-hidden="true"><span>♣</span></div>
      <div class="fighter enemy-info">
        <div class="fighter-name">${esc(state.enemy.name)}
          <span class="intent">Intent: ${esc(state.intent.label)}${state.weakened ? ` (−${state.weakened})` : ''}</span>
        </div>
        <div class="fighter-stats">${hpBar(state.enemy)}</div>
      </div>
      <div class="enemy-hand" aria-label="Warden hand, ${state.enemy.handSize} cards face down">
        ${Array.from({ length: state.enemy.handSize }, (_, i) => cardBack(i, state.enemy.handSize)).join('')}
      </div>
    </div>

    <div class="table-center">
      <div class="pile"><span class="pile-card">✦</span><span>Deck<br><strong>${state.deck.length}</strong></span></div>
      <div class="center-stage">
        ${last ? `<div class="played-slot">${cardFace(state.lastPlayed, 0, true)}</div>`
               : '<div class="played-empty">Play a card<br>onto the table</div>'}
        <p class="message">${esc(state.message)}</p>
        ${state.combo >= 1 ? `<p class="combo">Element combo ×${state.combo + 1} — next damage card +2</p>` : ''}
      </div>
      <div class="pile"><span class="pile-card discard-pile">◆</span><span>Discard<br><strong>${state.discard.length}</strong></span></div>
    </div>

    <div class="player-row">
      <div class="portrait player-portrait" aria-hidden="true"><span>▲</span></div>
      <div class="fighter player-info">
        <div class="fighter-name">${esc(state.player.name)}</div>
        <div class="fighter-stats">${hpBar(state.player)}</div>
      </div>
      <div class="energy" aria-label="Energy ${state.energy} of ${state.maxEnergy}">
        <span class="energy-label">Energy</span>${energyOrbs}
        <strong>${state.energy}/${state.maxEnergy}</strong>
      </div>
      <button class="primary end-turn" data-action="end-turn">End turn ⏎<span>E</span></button>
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
    <div class="end-table" aria-hidden="true">
      <div class="enemy-hand end-backs">${Array.from({ length: 5 }, (_, i) => cardBack(i, 5)).join('')}</div>
    </div>
    <p class="kicker">${won ? 'THE EMBER IS YOURS' : 'THE BRIAR CLOSES'}</p>
    <h1 class="end-title">${won ? '★ Victory!' : 'Defeat'}</h1>
    <p class="subtitle">${esc(state.message)}</p>
    <div class="end-stats">
      <div><strong>${score(state)}</strong><span>Final score</span></div>
      <div><strong>${state.turn}</strong><span>Turns</span></div>
      <div><strong>${state.played}</strong><span>Cards played</span></div>
      <div><strong>${state.damageDealt}</strong><span>Damage dealt</span></div>
      <div><strong>${state.player.hp} ♥</strong><span>Your HP left</span></div>
      <div><strong>${state.enemy.hp} ♥</strong><span>Warden HP left</span></div>
    </div>
    <button class="primary" data-action="restart">↻ &nbsp;Duel again</button>
    <p class="controls">Press R or Enter to play again</p>
  </section>`;
}

export function render(state) {
  if (state.screen === 'title') return renderTitle();
  if (state.screen === 'win' || state.screen === 'loss') return renderEnd(state);
  return renderBattle(state);
}
