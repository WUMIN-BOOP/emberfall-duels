// Rendering for Emberfall Duels v4: tower map, relic bar, shrines,
// vaults, peddler, painted title, battle table and end screens.

import { CARDS, ELEMENTS } from './cards.js';
import { score } from './engine.js';
import { MAP_NODES, MAP_EDGES, NODE_TYPES, nodeById } from './map.js';
import { RELICS } from './relics.js';
import { REST_CHOICES } from './rewards.js';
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

export function relicBar(state) {
  if (!state.relics || !state.relics.length) return '';
  return `<div class="relic-bar" aria-label="Your relics">${state.relics.map(id => {
    const r = RELICS[id];
    return `<span class="relic-chip" title="${esc(r.name)} — ${esc(r.text)}"><i>${r.icon}</i>${esc(r.name)}</span>`;
  }).join('')}<span class="gold-chip" title="Gold">◎ ${state.gold} gold</span></div>`;
}

function mapMini(state) {
  if (!state.map) return '';
  const cur = state.node;
  return `<span class="map-mini" aria-label="Tower progress">${MAP_NODES.map(n => {
    const cls = state.map.visited.includes(n.id) ? 'done' : cur && cur.id === n.id ? 'now' : '';
    return `<i class="mini-node ${cls}" title="${esc(n.name)}">${NODE_TYPES[n.type].icon}</i>`;
  }).join('')}</span>`;
}

export function renderTitle() {
  const showcase = ['wildfire', 'eclipse', 'inferno', 'starfall', 'phoenixGrace'];
  return `
  <section class="screen title-screen">
    ${arenaArt()}${embers(30)}
    <div class="title-fighter title-warden" aria-hidden="true">${wardenArt(false)}</div>
    <div class="title-fighter title-duelist" aria-hidden="true">${duelistArt()}</div>
    <p class="kicker">CLIMB THE THORN TOWER · ONE RUN · ONE EMBER</p>
    <h1>Emberfall<br><span>Duels</span></h1>
    <p class="subtitle">A roguelite climb up the moonlit Thorn Tower: choose your route through
      battles, elites, rest shrines, treasure vaults and a peddler's shop. Draft cards,
      collect relics, chain elements — and take the ember from the Thorn Warden on the roof.</p>
    <div class="showcase" aria-hidden="true">
      ${showcase.map((id, i) => `<div class="showcase-card" style="--i:${i}">${cardFace(id, i, true, { static:true })}</div>`).join('')}
    </div>
    <button class="primary big" data-action="start">▶ &nbsp;Begin the climb</button>
    <div class="howto">
      <div><strong>Choose your route</strong><span>Branching tower map: battle, elite, shrine, vault or shop — risk for reward.</span></div>
      <div><strong>Draft &amp; collect</strong><span>1-of-3 card drafts, 10 relics, gold and a peddler. Build your deck mid-run.</span></div>
      <div><strong>Chain elements</strong><span>Same element in a row: combo damage grows +2, +4, +6…</span></div>
      <div><strong>Survive phase two</strong><span>Below half HP the Warden enrages. Read the intent, guard heavy turns.</span></div>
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
      <span class="run-pill" aria-label="Tower floor">${state.node ? `Floor ${state.node.floor}/5 · ${esc(state.node.name)}` : 'The Thorn Tower'}</span>
      ${mapMini(state)}
      <span class="turn-pill">Turn ${state.turn}</span>
      <span class="score-pill">Score ${score(state)}</span>
      ${state.combo >= 1 ? `<span class="combo-pill">Combo ×${state.combo + 1} · next damage +${(state.combo + 1) * 2}</span>` : ''}
      <button class="ghost" data-action="restart">↻ Restart (R)</button>
    </header>
    ${relicBar(state)}

    <div class="arena">
      ${arenaArt()}${embers(18)}
      <div class="fighter-side enemy-side">
        <div class="portrait enemy-portrait ${state.enraged ? 'enraged' : ''}">${wardenArt(state.enraged, state.enemy.variant)}${fxFloaters(state, 'enemy')}</div>
        <div class="fighter-card">
          <div class="fighter-name">${esc(state.enemy.name)} <span class="fighter-title">${esc(state.enemy.title)}</span>${state.enraged ? ' <span class="enrage-tag">ENRAGED</span>' : ''}</div>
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
    <div class="end-fighter" aria-hidden="true">${won ? duelistArt() : wardenArt(true, state.enemy ? state.enemy.variant : 'warden')}</div>
    <p class="kicker">${won ? 'TOWER CLIMBED · THE EMBER IS YOURS' : 'THE BRIAR CLOSES'}</p>
    <h1 class="end-title">${won ? '★ Victory!' : 'Defeat'}</h1>
    <p class="subtitle">${esc(state.message)}</p>
    <div class="end-stats">
      <div><strong>${score(state)}</strong><span>Final score</span></div>
      <div><strong>${state.turn}</strong><span>Turns</span></div>
      <div><strong>${state.played}</strong><span>Cards played</span></div>
      <div><strong>${state.damageDealt}</strong><span>Damage dealt</span></div>
      <div><strong>×${state.maxCombo + 1}</strong><span>Best combo</span></div>
      <div><strong>${state.cleared} nodes</strong><span>Tower climbed</span></div>
      <div><strong>${state.relics.length} relics · ${state.gold}◎</strong><span>Relics &amp; gold</span></div>
      <div><strong>${state.player.hp} ♥</strong><span>Your HP left</span></div>
    </div>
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
    <p class="controls">Click a glowing node to climb · ⚔ battle · ♞ elite · ☾ rest shrine · ✦ treasure vault · ◎ peddler · ♜ boss</p>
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
          ${item.kind === 'card' ? cardFace(item.id, i, true, { static:true }) : `<span class="choice-icon big-icon">${item.kind === 'relic' ? RELICS[item.id].icon : '☾'}</span><strong>${esc(item.label)}</strong><span>${esc(item.blurb)}</span>`}
          <span class="reward-pick">${item.sold ? 'Sold' : `◎ ${item.price} gold · key ${i + 1}`}</span>
        </button>`).join('')}
    </div>
    <button class="primary" data-action="leave-shop">Leave &amp; climb on →</button>
  </section>`;
}

export function render(state) {
  if (state.screen === 'title') return renderTitle();
  if (state.screen === 'map') return renderMap(state);
  if (state.screen === 'rest') return renderRest(state);
  if (state.screen === 'relic') return renderRelic(state);
  if (state.screen === 'shop') return renderShop(state);
  if (state.screen === 'reward') return renderReward(state);
  if (state.screen === 'win' || state.screen === 'loss') return renderEnd(state);
  return renderBattle(state);
}
