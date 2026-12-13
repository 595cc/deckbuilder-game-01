// LANTERNFALL — a descent in cards. You are the last lantern-keeper, climbing
// down a flooded bell tower to relight the lamp the Hollow Keeper put out.
// Build a deck room by room; every enemy shows its intent before it strikes.
import { Rng, SEED_WORDS } from './rng.js';
import { CARDS, RELICS, POTIONS, STARTER_DECK, cardDef, rewardPool } from './cards.js';
import { encounterFor, intentText } from './enemies.js';
import { generateMap, NODE_META } from './map.js';
import { keeperArt, creatureArt } from './art.js';
import { createCombat, startPlayerTurn, playCard, endPlayerTurn, usePotion, needsTarget, intentOf } from './combat.js';
import { el, esc, cardEl, statusChips, renderTopbar, bindTips, showDeckOverlay } from './ui.js';
import { sfx } from './audio.js';

const screen = document.getElementById('screen');
const fxLayer = document.getElementById('fx');
let run = null;        // the whole run: hp, gold, deck, relics, map position
let combat = null;     // current fight, when in one
let selected = null;   // hand index awaiting a target
let potionArmed = null;
let busy = false;

function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 800);
  document.getElementById('stage').style.transform = `scale(${s})`;
}
addEventListener('resize', fitStage); fitStage();

function paintBackdrop() {
  const back = document.getElementById('backdrop');
  let html = '<div class="floor"></div>';
  for (const x of [70, 330, 760, 1020]) html += `<div class="arch" style="left:${x}px"></div>`;
  for (const x of [180, 560, 940]) html += `<div class="ray" style="left:${x}px"></div>`;
  const rng = new Rng('motes');
  for (let i = 0; i < 42; i++) {
    const size = rng.int(3, 9);
    html += `<div class="mote" style="left:${rng.int(0, 1260)}px;bottom:${rng.int(-40, 120)}px;width:${size}px;height:${size}px;animation-duration:${rng.int(9, 22)}s;animation-delay:-${rng.int(0, 18)}s"></div>`;
  }
  back.innerHTML = html;
}
paintBackdrop();

function topbar() {
  renderTopbar(run, {
    onDeck: () => run && showDeckOverlay('Your deck', run.deck),
    onPotion: i => {
      if (!combat || combat.over || busy) return;
      const id = run.potions[i];
      if (POTIONS[id].targeted) { potionArmed = i; selected = null; renderCombat(); }
      else {
        run.potions.splice(i, 1);
        animateEvents(usePotion(run, combat, id, null));
      }
    },
  });
}

function newRun(seedText) {
  const rng = new Rng(seedText);
  run = {
    seed: seedText, rng, hp: 80, maxHp: 80, gold: 60,
    deck: STARTER_DECK.map(id => ({ id, upgraded: false })),
    relics: [], potions: ['tonic'],
    map: generateMap(rng), at: '0-0', floor: 0,
    stats: { fights: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, started: Date.now() },
  };
  run.map.byId['0-0'].done = true;
  combat = null; selected = null;
  showMap('The gate sighs shut behind you. Choose your first landing.');
}

// ---------------- title ----------------
function showTitle() {
  run = null; combat = null; topbar();
  const seed = SEED_WORDS[Math.floor(Math.random() * SEED_WORDS.length)] + '-' + Math.floor(Math.random() * 900 + 100);
  screen.innerHTML = '';
  const wrap = el(`<div class="titlewrap">
    <h1 class="title">LANTERNFALL</h1>
    <div class="subtitle">A DESCENT IN CARDS</div>
    <div class="keeper">${keeperArt(150)}</div>
    <p class="blurb">The sea took the bell tower, and something below put out its lamp.
      You are the last <span class="kw">lantern-keeper</span>. Descend nine landings,
      build your deck from what the water gives back, and relight the deep.</p>
    <div class="row">
      <button class="btn" id="start">🏮 Begin the descent</button>
      <input class="seedbox" id="seed" value="${seed}" title="Run seed">
    </div>
    <div class="panel howto">
      <div><b>🗺️ CHOOSE THE ROAD</b>Branching landings: fights, elites, rests, a trader, strange water — and the Hollow Keeper at the bottom.</div>
      <div><b>🂠 BUILD THE DECK</b>Win cards after every fight, upgrade at rests, thin the deck at the trader. Combos beat raw numbers.</div>
      <div><b>⚔️ READ THE INTENT</b>Every enemy declares its next move above its head. Block the toll, or end it first. Keys 1–9 play cards, E ends the turn.</div>
    </div>
  </div>`);
  wrap.querySelector('#start').addEventListener('click', () => {
    sfx.bell();
    newRun(wrap.querySelector('#seed').value.trim() || seed);
  });
  screen.append(wrap);
}

// ---------------- map ----------------
function showMap(note) {
  combat = null; selected = null; topbar();
  const { rows, byId } = run.map;
  const here = byId[run.at];
  const reachable = new Set(here.next);
  screen.innerHTML = '';
  const wrap = el(`<div class="mapwrap">
    <div class="mapleft">
      <h2>The Tower Chart</h2>
      <p>${esc(note || 'The water is patient. Pick the next landing.')}</p>
      <p>Seed <span class="kw">${esc(run.seed)}</span> · Deck <span class="kw">${run.deck.length}</span> cards</p>
      <div class="legend">
        ${Object.entries(NODE_META).filter(([k]) => k !== 'start').map(([, m]) =>
          `<div><span class="dot">${m.ico}</span>${m.label}</div>`).join('')}
      </div>
    </div>
    <div class="mapboard"></div>
  </div>`);
  const board = wrap.querySelector('.mapboard');
  let edges = '';
  for (const row of rows) for (const node of row) for (const nid of node.next) {
    const up = byId[nid];
    const live = node.id === run.at;
    edges += `<line x1="${node.x}" y1="${node.y}" x2="${up.x}" y2="${up.y}"
      stroke="${live ? '#ffd98f' : 'rgba(168,200,207,.34)'}" stroke-width="${live ? 3.4 : 2.2}"
      stroke-dasharray="${live ? '1 0' : '5 7'}" stroke-linecap="round"/>`;
  }
  board.append(el(`<svg class="edges" viewBox="0 0 920 690" preserveAspectRatio="none">${edges}</svg>`));
  for (const row of rows) for (const node of row) {
    const meta = NODE_META[node.kind];
    const cls = ['node', node.kind === 'boss' ? 'boss' : '', node.done ? 'done' : '',
      node.id === run.at ? 'here' : '', reachable.has(node.id) ? 'next' : ''].join(' ');
    const nodeEl = el(`<div class="${cls}" style="left:${node.x / 9.2}%;top:${node.y / 6.9}%">
      ${node.id === run.at ? '🏮' : meta.ico}
      ${(node.kind === 'boss' || reachable.has(node.id)) ? `<span class="tag">${meta.label.toUpperCase()}</span>` : ''}
    </div>`);
    if (reachable.has(node.id)) nodeEl.addEventListener('click', () => enterNode(node));
    board.append(nodeEl);
  }
  screen.append(wrap);
}

function enterNode(node) {
  run.at = node.id; run.floor = node.row; node.done = true;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') startCombat(node);
  else if (node.kind === 'rest') showRest();
  else if (node.kind === 'shop') showShop();
  else if (node.kind === 'event') showEvent();
}

// ---------------- combat ----------------
function startCombat(node) {
  const enemyIds = encounterFor(run.rng, node.row, node.kind);
  combat = createCombat(run, run.rng, enemyIds, node.row);
  combat.kind = node.kind;
  selected = null; potionArmed = null;
  const events = startPlayerTurn(run, combat);
  renderCombat();
  animateEvents(events, true);
  if (node.kind === 'boss') sfx.bell();
}

function fighterPos(index, count) {
  const spread = count === 1 ? [880] : count === 2 ? [740, 1010] : [620, 860, 1100];
  return spread[index];
}

function renderCombat() {
  topbar();
  screen.innerHTML = '';
  const battle = el('<div class="battle"></div>');
  // player
  const player = el(`<div class="fighter" id="fighter-player" style="left:96px">
    <div class="art">${keeperArt(196)}</div>
    <div class="name">Lantern-Keeper</div>
    <div class="hpbar"><div class="fill player" style="width:${100 * run.hp / run.maxHp}%"></div>
      <div class="num">❤️ ${run.hp} / ${run.maxHp}</div></div>
    <div class="statusrow">${statusChips(combat.status)}</div>
    ${combat.block > 0 ? `<div class="blockbadge" data-tip="Block absorbs damage this turn.">${combat.block}</div>` : ''}
  </div>`);
  battle.append(player);
  // enemies
  combat.enemies.forEach((enemy, i) => {
    if (!enemy.alive) return;
    const intent = intentText(intentOf(enemy), enemy);
    const targetable = selected !== null || potionArmed !== null;
    const node = el(`<div class="fighter enemy ${targetable ? 'targetable' : ''}" id="fighter-${i}"
        style="left:${fighterPos(i, combat.enemies.filter(e => e.alive).length) - 115}px">
      <div class="intent ${intent.hostile ? '' : 'calm'}" data-tip="Intent: next turn this enemy will <b>${esc(intentOf(enemy).label)}</b>.">
        ${intent.icon} ${intent.main} <span class="sub">${esc(intent.sub)}</span></div>
      <div class="art">${creatureArt(enemy.art, Math.round(196 * enemy.scale))}</div>
      <div class="name">${esc(enemy.name)}</div>
      <div class="hpbar"><div class="fill" style="width:${100 * enemy.hp / enemy.maxHp}%"></div>
        <div class="num">❤️ ${enemy.hp} / ${enemy.maxHp}</div></div>
      <div class="statusrow">${statusChips(enemy.status)}</div>
      ${enemy.block > 0 ? `<div class="blockbadge">${enemy.block}</div>` : ''}
    </div>`);
    node.addEventListener('click', () => onEnemyClick(enemy));
    battle.append(node);
  });
  // hand zone
  const zone = el(`<div class="handzone">
    <div class="energy"><div><div class="big">${combat.energy}/${combat.maxEnergy}</div><div class="lab">ENERGY</div></div></div>
    <div class="pile draw" id="pile-draw"><div><div class="n">${combat.drawPile.length}</div><div class="lab">DRAW</div></div></div>
    <div class="pile discard" id="pile-discard"><div><div class="n">${combat.discardPile.length}</div><div class="lab">DISCARD</div></div></div>
    <div class="pile exhaust" id="pile-exhaust"><div><div class="n">${combat.exhaustPile.length}</div><div class="lab">EXHAUST</div></div></div>
    <button class="btn endturn" id="endturn">End Turn ⏭</button>
    <div class="hand"></div>
  </div>`);
  const hand = zone.querySelector('.hand');
  const n = combat.hand.length;
  combat.hand.forEach((card, i) => {
    const def = cardDef(card.id, card.upgraded);
    const node = cardEl(card, { key: i + 1 });
    const rot = n > 1 ? (i - (n - 1) / 2) * 4.2 : 0;
    const lift = n > 1 ? Math.abs(i - (n - 1) / 2) * 7 : 0;
    node.style.transform = `rotate(${rot}deg) translateY(${lift}px)`;
    node.style.zIndex = 10 + i;
    if (combat.energy < def.cost) node.classList.add('unplayable');
    if (selected === i) node.classList.add('selected');
    node.addEventListener('click', () => onCardClick(i));
    hand.append(node);
  });
  zone.querySelector('#endturn').addEventListener('click', onEndTurn);
  zone.querySelector('#pile-draw').addEventListener('click', () => showDeckOverlay('Draw pile', combat.drawPile));
  zone.querySelector('#pile-discard').addEventListener('click', () => showDeckOverlay('Discard pile', combat.discardPile));
  zone.querySelector('#pile-exhaust').addEventListener('click', () => showDeckOverlay('Exhausted', combat.exhaustPile));
  battle.append(zone);
  screen.append(battle);
  bindTips(battle);
}

function onCardClick(i) {
  if (busy || combat.over) return;
  const card = combat.hand[i];
  const def = cardDef(card.id, card.upgraded);
  if (combat.energy < def.cost) { sfx.block(); return; }
  if (needsTarget(def) && combat.enemies.filter(e => e.alive).length > 1) {
    selected = selected === i ? null : i;
    renderCombat();
    return;
  }
  selected = null;
  const target = combat.enemies.find(e => e.alive);
  run.stats.cardsPlayed++;
  animateEvents(playCard(run, combat, i, target));
}

function onEnemyClick(enemy) {
  if (busy || combat.over) return;
  if (potionArmed !== null) {
    const id = run.potions[potionArmed];
    run.potions.splice(potionArmed, 1);
    potionArmed = null;
    animateEvents(usePotion(run, combat, id, enemy));
    return;
  }
  if (selected === null) return;
  const i = selected; selected = null;
  run.stats.cardsPlayed++;
  animateEvents(playCard(run, combat, i, enemy));
}

function onEndTurn() {
  if (busy || combat.over) return;
  selected = null;
  busy = true;
  const events = endPlayerTurn(run, combat);
  renderCombat();
  animateEvents(events);
  setTimeout(() => {
    busy = false;
    if (combat.over) return finishCombat();
    const turnEvents = startPlayerTurn(run, combat);
    renderCombat();
    animateEvents(turnEvents, true);
  }, 950);
}

function floatNum(target, text, cls) {
  const node = el(`<div class="dmgnum ${cls || ''}">${text}</div>`);
  let x = 210, y = 300;
  if (target !== 'player' && target) {
    const idx = combat.enemies.indexOf(target);
    const alive = combat.enemies.filter(e => e.alive).length;
    x = fighterPos(Math.max(0, idx), alive) - 30 + Math.random() * 60;
    y = 270 + Math.random() * 40;
  }
  node.style.left = x + 'px'; node.style.top = y + 'px';
  fxLayer.append(node);
  setTimeout(() => node.remove(), 1100);
}

function animateEvents(events, quiet) {
  if (!events) return;
  renderCombat();
  for (const ev of events) {
    if (ev.t === 'banner' && !quiet) {
      const b = el(`<div class="banner">${esc(ev.text)}</div>`);
      fxLayer.append(b); setTimeout(() => b.remove(), 1550);
    }
    if (ev.t === 'dmg') {
      if (ev.amount > 0) floatNum(ev.target, `-${ev.amount}`, ev.target === 'player' ? 'hurt' : '');
      else if (ev.blocked > 0) floatNum(ev.target, 'BLOCKED', 'blocked');
      if (ev.target !== 'player') run.stats.damageDealt += ev.amount;
      const idx = ev.target === 'player' ? 'player' : combat.enemies.indexOf(ev.target);
      const node = document.getElementById(`fighter-${idx}`);
      if (node) { node.classList.remove('shake'); void node.offsetWidth; node.classList.add('shake'); }
      if (!quiet) ev.target === 'player' ? sfx.hurt() : sfx.hit();
    }
    if (ev.t === 'heal') { floatNum('player', `+${ev.amount}`, 'heal'); if (!quiet) sfx.heal(); }
    if (ev.t === 'block' && !quiet) sfx.block();
    if (ev.t === 'play' && !quiet) sfx.play();
    if (ev.t === 'die' && !quiet) sfx.die();
    if (ev.t === 'enemyAct') {
      const idx = combat.enemies.indexOf(ev.enemy);
      const node = document.getElementById(`fighter-${idx}`);
      if (node && ev.intent.kind === 'attack') node.classList.add('lunge');
    }
  }
  if (combat && combat.over && !busy) setTimeout(finishCombat, 900);
}

function finishCombat() {
  if (!combat || !combat.over) return;
  const kind = combat.kind;
  combat = null; selected = null; busy = false;
  if (run.hp <= 0) return showEnd(false);
  run.stats.fights++;
  if (kind === 'elite') run.stats.elites++;
  if (run.relics.includes('iron_lung')) run.hp = Math.min(run.maxHp, run.hp + 3);
  if (kind === 'boss') return showEnd(true);
  const gold = kind === 'elite' ? run.rng.int(38, 55) : run.rng.int(16, 30);
  run.gold += gold;
  const drops = [];
  if (run.potions.length < 3 && run.rng.chance(kind === 'elite' ? 0.85 : 0.4)) {
    const p = run.rng.pick(Object.keys(POTIONS));
    run.potions.push(p); drops.push(POTIONS[p]);
  }
  if (kind === 'elite' && run.relics.includes('moth_jar') && run.potions.length < 3) {
    run.potions.push(run.rng.pick(Object.keys(POTIONS)));
  }
  let relic = null;
  if (kind === 'elite') {
    const unowned = Object.keys(RELICS).filter(id => !run.relics.includes(id));
    if (unowned.length) { relic = run.rng.pick(unowned); gainRelic(relic); }
  }
  sfx.coin();
  showReward(gold, drops, relic, kind);
}

function gainRelic(id) {
  run.relics.push(id);
  if (id === 'salt_locket') { run.maxHp += 8; run.hp = Math.min(run.maxHp, run.hp + 8); }
}

// ---------------- reward / rest / shop / event / end ----------------
function choiceScreen(title, sub, bodyNodes, footNodes) {
  topbar();
  screen.innerHTML = '';
  const wrap = el(`<div class="choicewrap"><h2>${title}</h2><div class="sub">${sub}</div></div>`);
  for (const n of bodyNodes) wrap.append(n);
  if (footNodes && footNodes.length) {
    const foot = el('<div class="foot"></div>');
    for (const n of footNodes) foot.append(n);
    wrap.append(foot);
  }
  screen.append(wrap);
  bindTips(wrap);
  return wrap;
}

function showReward(gold, drops, relic, kind) {
  const offers = rewardPool(run.rng, 3, run.deck.map(c => c.id));
  const grid = el('<div class="cardgrid"></div>');
  for (const id of offers) {
    grid.append(cardEl({ id, upgraded: false }, {
      onClick: () => {
        run.deck.push({ id, upgraded: false });
        sfx.coin();
        showMap(`You take ${CARDS[id].name}. The deck grows heavier — and sharper.`);
      },
    }));
  }
  const extras = [
    relic ? `Relic claimed: <span class="kw">${RELICS[relic].ico} ${RELICS[relic].name}</span> — ${RELICS[relic].text}` : '',
    ...drops.map(p => `Potion found: <span class="kw">${p.ico} ${p.name}</span>`),
  ].filter(Boolean).join('<br>');
  const skip = el('<button class="btn ghost">Skip — keep the deck lean</button>');
  skip.addEventListener('click', () => showMap('You leave the cards to the water.'));
  choiceScreen(
    kind === 'elite' ? '💀 Elite Felled' : '⚔️ Victory',
    `The water gives back <span class="kw">🪙 ${gold} gold</span>.${extras ? '<br>' + extras : ''}<br>Choose a card for your deck:`,
    [grid], [skip],
  );
}

function showRest() {
  const healAmt = Math.floor(run.maxHp * 0.3);
  const grid = el('<div class="cardgrid"></div>');
  const rest = el(`<div class="panel bigchoice"><div class="ico">🏮</div><h3>Trim & Rest</h3>
    <p>Sit with the lantern. Heal <span class="kw">${healAmt} HP</span> (30% of max).</p></div>`);
  rest.addEventListener('click', () => {
    run.hp = Math.min(run.maxHp, run.hp + healAmt);
    sfx.heal();
    showMap('The flame steadies. So do your hands.');
  });
  const smith = el(`<div class="panel bigchoice"><div class="ico">🔨</div><h3>Reforge a Card</h3>
    <p>Upgrade one card in your deck — permanently stronger, marked with a <span class="kw">+</span>.</p></div>`);
  smith.addEventListener('click', () => {
    const upgradable = run.deck.map((c, i) => ({ c, i })).filter(({ c }) => !c.upgraded);
    if (!upgradable.length) return showMap('Every card already shines. You rest instead.');
    const grid2 = el('<div class="cardgrid"></div>');
    for (const { c, i } of upgradable.slice(0, 10)) {
      grid2.append(cardEl(c, {
        onClick: () => {
          run.deck[i] = { id: c.id, upgraded: true };
          sfx.coin();
          showMap(`${CARDS[c.id].name} is reforged. It hums faintly.`);
        },
      }));
    }
    choiceScreen('🔨 Reforge', 'Choose a card to upgrade:', [grid2], []);
  });
  grid.append(rest, smith);
  choiceScreen('🏮 Lantern Rest', 'A dry landing, a lit niche, a moment above the waterline.', [grid], []);
}

function showShop() {
  const rng = run.rng;
  const cardOffers = rewardPool(rng, 3, []).map(id => ({
    id, price: CARDS[id].rarity === 'rare' ? rng.int(140, 175) : CARDS[id].rarity === 'uncommon' ? rng.int(80, 105) : rng.int(45, 65),
  }));
  const unowned = Object.keys(RELICS).filter(id => !run.relics.includes(id));
  const relicOffer = unowned.length ? { id: rng.pick(unowned), price: rng.int(150, 190) } : null;
  const potionOffer = { id: rng.pick(Object.keys(POTIONS)), price: rng.int(35, 55) };
  let removePrice = 75;

  function render() {
    const grid = el('<div class="cardgrid"></div>');
    for (const offer of cardOffers) {
      const holder = el('<div></div>');
      const node = cardEl({ id: offer.id, upgraded: false }, {
        onClick: () => {
          if (offer.sold || run.gold < offer.price) return;
          run.gold -= offer.price; offer.sold = true;
          run.deck.push({ id: offer.id, upgraded: false });
          sfx.coin(); render();
        },
      });
      if (offer.sold) node.classList.add('soldout');
      holder.append(node, el(`<div class="price">🪙 ${offer.sold ? 'SOLD' : offer.price}</div>`));
      grid.append(holder);
    }
    const side = el('<div class="cardgrid" style="margin-top:26px"></div>');
    if (relicOffer) {
      const r = RELICS[relicOffer.id];
      const node = el(`<div class="panel bigchoice" style="width:260px;padding:18px">
        <div class="ico">${r.ico}</div><h3>${r.name}</h3><p>${r.text}</p>
        <div class="price">🪙 ${relicOffer.sold ? 'SOLD' : relicOffer.price}</div></div>`);
      if (relicOffer.sold) node.classList.add('soldout');
      node.addEventListener('click', () => {
        if (relicOffer.sold || run.gold < relicOffer.price) return;
        run.gold -= relicOffer.price; relicOffer.sold = true;
        gainRelic(relicOffer.id); sfx.coin(); render();
      });
      side.append(node);
    }
    const p = POTIONS[potionOffer.id];
    const pNode = el(`<div class="panel bigchoice" style="width:260px;padding:18px">
      <div class="ico">${p.ico}</div><h3>${p.name}</h3><p>${p.text}</p>
      <div class="price">🪙 ${potionOffer.sold ? 'SOLD' : potionOffer.price}</div></div>`);
    if (potionOffer.sold) pNode.classList.add('soldout');
    pNode.addEventListener('click', () => {
      if (potionOffer.sold || run.gold < potionOffer.price || run.potions.length >= 3) return;
      run.gold -= potionOffer.price; potionOffer.sold = true;
      run.potions.push(potionOffer.id); sfx.coin(); render();
    });
    side.append(pNode);
    const removeNode = el(`<div class="panel bigchoice" style="width:260px;padding:18px">
      <div class="ico">✂️</div><h3>Cut a Card</h3><p>The trader snips one card from your deck, forever.</p>
      <div class="price">🪙 ${removePrice}</div></div>`);
    removeNode.addEventListener('click', () => {
      if (run.gold < removePrice) return;
      const grid2 = el('<div class="cardgrid"></div>');
      run.deck.forEach((c, i) => {
        grid2.append(cardEl(c, {
          onClick: () => {
            run.gold -= removePrice; removePrice += 25;
            run.deck.splice(i, 1); sfx.coin(); render();
          },
        }));
      });
      const back = el('<button class="btn ghost">← Back to the trader</button>');
      back.addEventListener('click', render);
      choiceScreen('✂️ Cut a Card', 'Which card does the water keep?', [grid2], [back]);
    });
    side.append(removeNode);
    const leave = el('<button class="btn">Leave the trader →</button>');
    leave.addEventListener('click', () => showMap('The trader poles away into the dark, humming.'));
    choiceScreen('🪙 The Tide Trader',
      `“Everything the sea swallowed, keeper — priced to move.” &nbsp; You carry <span class="kw">🪙 ${run.gold}</span>.`,
      [grid, side], [leave]);
  }
  render();
}

const EVENTS = [
  {
    title: '❓ The Sunken Chapel',
    text: 'A chapel bell hangs below the waterline, green with age. Something glints inside it — and something else is breathing in the dark of the nave.',
    choices: [
      { label: 'Reach into the bell', sub: 'Gain a relic, lose 8 HP', apply() {
          const unowned = Object.keys(RELICS).filter(id => !run.relics.includes(id));
          if (unowned.length) gainRelic(run.rng.pick(unowned));
          run.hp = Math.max(1, run.hp - 8);
          return 'Cold teeth close on your wrist — but your hand comes back holding something old and useful.';
        } },
      { label: 'Ring it once', sub: 'Heal 10 HP', apply() {
          run.hp = Math.min(run.maxHp, run.hp + 10);
          return 'The note rolls through the water. For a moment, everything down here remembers being dry.';
        } },
      { label: 'Swim on', sub: 'Nothing happens', apply: () => 'You leave the bell to its congregation.' },
    ],
  },
  {
    title: '❓ The Drowned Library',
    text: 'Shelves of swollen ledgers. One book is dry. It is open to a page with your name on it, in handwriting you almost recognise.',
    choices: [
      { label: 'Read the page', sub: 'Add a rare card, lose 6 Max HP', apply() {
          const rares = Object.keys(CARDS).filter(id => CARDS[id].rarity === 'rare');
          run.deck.push({ id: run.rng.pick(rares), upgraded: false });
          run.maxHp -= 6; run.hp = Math.min(run.hp, run.maxHp);
          return 'The page teaches you something the tower would rather keep. It costs you a little of yourself.';
        } },
      { label: 'Sell the ledgers', sub: 'Gain 70 gold', apply() {
          run.gold += 70;
          return 'The trader pays well for other people\'s endings.';
        } },
      { label: 'Close the book', sub: 'Upgrade a random card', apply() {
          const plain = run.deck.filter(c => !c.upgraded);
          if (plain.length) run.rng.pick(plain).upgraded = true;
          return 'You close it gently. Somewhere, a card in your deck burns a little brighter.';
        } },
    ],
  },
  {
    title: '❓ A School of Glass Fish',
    text: 'A thousand glass fish turn as one, each carrying a coin in its mouth. They are watching your lantern the way creditors watch a door.',
    choices: [
      { label: 'Feed them light', sub: 'Lose 40 gold, heal 16 HP', apply() {
          if (run.gold < 40) return 'You have nothing they want. They drift away, disappointed.';
          run.gold -= 40; run.hp = Math.min(run.maxHp, run.hp + 16);
          return 'They nibble the lamplight and leave you strangely mended.';
        } },
      { label: 'Scatter them', sub: 'Gain 55 gold, lose 6 HP', apply() {
          run.gold += 55; run.hp = Math.max(1, run.hp - 6);
          return 'Coins rain down. So do a thousand small cuts.';
        } },
      { label: 'Watch them pass', sub: 'Gain a potion', apply() {
          if (run.potions.length < 3) run.potions.push(run.rng.pick(Object.keys(POTIONS)));
          return 'One fish drops a phial at your feet, as if paying a toll.';
        } },
    ],
  },
];

function showEvent() {
  const ev = run.rng.pick(EVENTS);
  const grid = el('<div class="cardgrid"></div>');
  for (const choice of ev.choices) {
    const node = el(`<div class="panel bigchoice"><h3>${choice.label}</h3><p>${choice.sub}</p></div>`);
    node.addEventListener('click', () => {
      const result = choice.apply();
      sfx.coin();
      const cont = el('<button class="btn">Continue →</button>');
      cont.addEventListener('click', () => showMap('The tower keeps its counsel.'));
      choiceScreen(ev.title, `<span class="eventtext">${esc(result)}</span>`, [], [cont]);
      if (run.hp <= 0) showEnd(false);
    });
    grid.append(node);
  }
  choiceScreen(ev.title, `<span class="eventtext">${esc(ev.text)}</span>`, [grid], []);
}

function showEnd(won) {
  combat = null; topbar();
  const mins = Math.max(1, Math.round((Date.now() - run.stats.started) / 60000));
  if (won) sfx.win(); else sfx.die();
  const again = el('<button class="btn">🏮 Descend again</button>');
  again.addEventListener('click', showTitle);
  choiceScreen(
    won ? '🕯️ The Lamp Is Lit' : '🌊 The Light Goes Out',
    won
      ? 'The Hollow Keeper folds like a wet coat. Below you, the great lamp catches — and the whole drowned tower answers, window by window.'
      : `The water closes over the lantern at landing ${run.floor + 1}. The tower keeps another keeper.`,
    [el(`<div class="stats">
      <div><div class="v">${run.floor + 1}/9</div><div class="k">LANDINGS</div></div>
      <div><div class="v">${run.stats.fights}</div><div class="k">FIGHTS WON</div></div>
      <div><div class="v">${run.deck.length}</div><div class="k">DECK SIZE</div></div>
      <div><div class="v">${run.stats.damageDealt}</div><div class="k">DAMAGE DEALT</div></div>
      <div><div class="v">${mins}m</div><div class="k">DESCENT TIME</div></div>
    </div>`)],
    [again],
  );
}

// ---------------- keyboard ----------------
addEventListener('keydown', e => {
  if (!combat || busy) return;
  if (e.key >= '1' && e.key <= '9') {
    const i = Number(e.key) - 1;
    if (i < combat.hand.length) onCardClick(i);
  } else if (e.key === 'e' || e.key === 'E' || e.key === ' ') {
    e.preventDefault(); onEndTurn();
  } else if (e.key === 'Escape') {
    selected = null; potionArmed = null; renderCombat();
  }
});

// ---------------- screenshot staging ----------------
// ?shot=combat|map|reward|boss&seed=word — builds a real mid-run state so the
// entry screenshots are honest renders of the game itself.
function stageShot(kind, seed) {
  newRun(seed);
  run.hp = 64; run.gold = 132; run.floor = 5;
  run.deck = [
    'spark_jab', 'spark_jab', 'guard_wick', 'guard_wick', 'harpoon_lunge', 'lantern_swing',
    'cinder_arc', 'tide_cutter', 'oilskin', 'second_wind', 'ember_rain', 'salt_circle',
    'brass_heart', 'mist_veil', 'bell_strike',
  ].map((id, i) => ({ id, upgraded: i === 4 || i === 10 }));
  run.relics = ['brass_compass', 'ember_wick', 'anchor_charm'];
  run.potions = ['ember_flask', 'surge'];
  // mark a plausible path down the chart
  let node = run.map.byId['0-0'];
  for (let r = 1; r <= 5; r++) {
    node = run.map.byId[node.next[0]];
    node.done = true; run.at = node.id;
  }
  if (kind === 'map') { showMap('Five landings down. The chart branches — elite, trader, or strange water?'); return; }
  if (kind === 'reward') {
    run.stats.fights = 5;
    run.gold += 47;
    showReward(47, [POTIONS.tonic], 'glass_eye', 'elite');
    run.relics.push('glass_eye'); topbar();
    return;
  }
  const isBoss = kind === 'boss';
  const enemyIds = isBoss ? ['hollow_keeper'] : ['pale_angler', 'glass_eel'];
  combat = createCombat(run, run.rng, enemyIds, isBoss ? 8 : 5);
  combat.kind = isBoss ? 'boss' : 'battle';
  run.floor = isBoss ? 8 : 5;
  startPlayerTurn(run, combat);
  // a readable, honest hand for the camera
  combat.hand = ['bell_strike', 'ember_rain', 'salt_circle', 'tide_cutter', 'trim_wick']
    .map((id, i) => ({ id, upgraded: i === 1 }));
  combat.block = 9;
  combat.status.strength = 2;
  combat.enemies[0].status.vuln = 2;
  if (combat.enemies[1]) combat.enemies[1].status.brine = 3;
  combat.enemies[0].hp = Math.floor(combat.enemies[0].maxHp * 0.72);
  if (isBoss) combat.enemies[0].step = 4; // Last Light: the big declared hit
  renderCombat();
}

const params = new URLSearchParams(location.search);
if (params.get('shot')) stageShot(params.get('shot'), params.get('seed') || 'lantern-7');
else showTitle();
